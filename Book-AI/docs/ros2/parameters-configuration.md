---
sidebar_position: 3
title: ROS 2 Parameters and Configuration
---

# ROS 2 Parameters and Configuration

Parameters in ROS 2 provide a way to configure nodes at runtime. This chapter covers how to define, use, and manage parameters effectively.

## Parameter Basics

Parameters are key-value pairs that allow configuration of nodes without recompilation. They can be:

- Declared programmatically in code
- Set via command line
- Loaded from YAML files
- Changed at runtime

### C++ Parameter Declaration and Usage

```cpp
#include "rclcpp/rclcpp.hpp"

class ParameterExample : public rclcpp::Node
{
public:
  ParameterExample() : Node("parameter_example")
  {
    // Declare parameters with default values
    this->declare_parameter("robot_name", "default_robot");
    this->declare_parameter("max_velocity", 1.0);
    this->declare_parameter("safety_mode", true);
    this->declare_parameter("joint_limits", std::vector<double>{-1.57, 1.57});

    // Get parameter values
    robot_name_ = this->get_parameter("robot_name").as_string();
    max_velocity_ = this->get_parameter("max_velocity").as_double();
    safety_mode_ = this->get_parameter("safety_mode").as_bool();

    RCLCPP_INFO(this->get_logger(), "Robot name: %s", robot_name_.c_str());
    RCLCPP_INFO(this->get_logger(), "Max velocity: %.2f", max_velocity_);
    RCLCPP_INFO(this->get_logger(), "Safety mode: %s", safety_mode_ ? "ON" : "OFF");

    // Set up parameter callback
    parameters_callback_handle_ = this->add_on_set_parameters_callback(
      std::bind(&ParameterExample::parametersCallback, this, std::placeholders::_1));
  }

private:
  rcl_interfaces::msg::SetParametersResult parametersCallback(
    const std::vector<rclcpp::Parameter> &parameters)
  {
    auto result = rcl_interfaces::msg::SetParametersResult();
    result.successful = true;

    for (const auto &parameter : parameters) {
      if (parameter.get_name() == "max_velocity" && parameter.get_type() == rclcpp::ParameterType::PARAMETER_DOUBLE) {
        if (parameter.as_double() > 5.0) {
          result.successful = false;
          result.reason = "Max velocity cannot exceed 5.0";
          return result;
        }
        max_velocity_ = parameter.as_double();
      }
    }

    return result;
  }

  std::string robot_name_;
  double max_velocity_;
  bool safety_mode_;
  OnSetParametersCallbackHandle::SharedPtr parameters_callback_handle_;
};

int main(int argc, char * argv[])
{
  rclcpp::init(argc, argv);
  rclcpp::spin(std::make_shared<ParameterExample>());
  rclcpp::shutdown();
  return 0;
}
```

### Python Parameter Declaration and Usage

```python
import rclpy
from rclpy.node import Node
from rclpy.parameter import Parameter
from rcl_interfaces.msg import ParameterDescriptor, ParameterType

class ParameterExample(Node):

    def __init__(self):
        super().__init__('parameter_example')

        # Declare parameters with descriptors
        self.declare_parameter(
            'robot_name',
            'default_robot',
            ParameterDescriptor(
                type=ParameterType.PARAMETER_STRING,
                description='Name of the robot'
            )
        )

        self.declare_parameter(
            'max_velocity',
            1.0,
            ParameterDescriptor(
                type=ParameterType.PARAMETER_DOUBLE,
                description='Maximum linear velocity',
                floating_point_range=[ParameterDescriptor().floating_point_range],
            )
        )

        self.declare_parameter(
            'safety_mode',
            True,
            ParameterDescriptor(
                type=ParameterType.PARAMETER_BOOL,
                description='Enable safety features'
            )
        )

        # Get parameter values
        self.robot_name = self.get_parameter('robot_name').value
        self.max_velocity = self.get_parameter('max_velocity').value
        self.safety_mode = self.get_parameter('safety_mode').value

        self.get_logger().info(f'Robot name: {self.robot_name}')
        self.get_logger().info(f'Max velocity: {self.max_velocity}')
        self.get_logger().info(f'Safety mode: {self.safety_mode}')

        # Set up parameter callback
        self.add_on_set_parameters_callback(self.parameters_callback)

    def parameters_callback(self, params):
        """Validate and handle parameter changes"""
        for param in params:
            if param.name == 'max_velocity' and param.type_ == ParameterType.PARAMETER_DOUBLE:
                if param.value > 5.0:
                    return SetParametersResult(successful=False, reason='Max velocity cannot exceed 5.0')

        return SetParametersResult(successful=True)


def main(args=None):
    rclpy.init(args=args)
    node = ParameterExample()

    try:
        rclpy.spin(node)
    except KeyboardInterrupt:
        pass
    finally:
        node.destroy_node()
        rclpy.shutdown()


if __name__ == '__main__':
    main()
```

## Parameter Files (YAML)

Parameters can be loaded from YAML files:

```yaml
# config/robot_params.yaml
/**:  # Applies to all nodes
  ros__parameters:
    global_param: 42
    debug_mode: false

robot_controller:  # Applies to specific node
  ros__parameters:
    robot_name: "my_robot"
    max_velocity: 0.5
    safety_mode: true
    joint_limits:
      - -1.57
      - 1.57
    pid_gains:
      kp: 1.0
      ki: 0.1
      kd: 0.05

sensor_processor:
  ros__parameters:
    update_rate: 30.0
    noise_level: 0.01
    sensor_range: 10.0
```

## Loading Parameters

### Launch File Integration

```python
from launch import LaunchDescription
from launch_ros.actions import Node
from launch.substitutions import PathJoinSubstitution
from launch_ros.substitutions import FindPackageShare

def generate_launch_description():
    # Path to parameter file
    param_file = PathJoinSubstitution([
        FindPackageShare('my_robot_package'),
        'config',
        'robot_params.yaml'
    ])

    robot_controller = Node(
        package='my_robot_package',
        executable='robot_controller',
        name='robot_controller',
        parameters=[param_file],  # Load parameters from file
        remappings=[
            ('cmd_vel', 'cmd_vel_safe'),
        ],
        # Additional arguments
        arguments=['--ros-args', '--log-level', 'info']
    )

    sensor_processor = Node(
        package='my_robot_package',
        executable='sensor_processor',
        name='sensor_processor',
        parameters=[param_file],  # Same file or different one
    )

    return LaunchDescription([
        robot_controller,
        sensor_processor,
    ])
```

## Parameter Services

ROS 2 provides built-in services for parameter management:

```bash
# List all parameters for a node
ros2 param list /robot_controller

# Get a specific parameter
ros2 param get /robot_controller robot_name

# Set a parameter at runtime
ros2 param set /robot_controller max_velocity 2.0

# Dump all parameters to a file
ros2 param dump /robot_controller --output params.yaml
```

## Advanced Parameter Patterns

### Grouped Parameters

```cpp
// Use parameter subgroups for organization
this->declare_parameter("navigation.linear_speed", 0.5);
this->declare_parameter("navigation.angular_speed", 1.0);
this->declare_parameter("navigation.safety_distance", 0.5);

// Access grouped parameters
double linear_speed = this->get_parameter("navigation.linear_speed").as_double();
double angular_speed = this->get_parameter("navigation.angular_speed").as_double();
double safety_distance = this->get_parameter("navigation.safety_distance").as_double();
```

### Parameter Auto-Save

```python
class ConfigurableNode(Node):

    def __init__(self):
        super().__init__('configurable_node')

        # Declare parameters with default values
        self.declare_parameter('config_file', '/home/user/config.yaml')

        # Load additional parameters from file if specified
        config_file = self.get_parameter('config_file').value
        if config_file and os.path.exists(config_file):
            self.load_parameters_from_file(config_file)

    def save_current_params(self, filename):
        """Save current parameter values to file"""
        all_params = self._parameters
        param_dict = {}

        for name, param in all_params.items():
            param_dict[name] = param.value

        with open(filename, 'w') as f:
            yaml.dump({'**': {'ros__parameters': param_dict}}, f)
```

## Best Practices

1. **Use Descriptive Names**: Use clear, descriptive parameter names
2. **Validate Parameters**: Always validate parameters in callbacks
3. **Provide Defaults**: Always provide sensible default values
4. **Document Parameters**: Document all parameters in your code
5. **Group Related Parameters**: Use namespaces for related parameters
6. **Use Appropriate Types**: Choose the correct parameter type
7. **Consider Performance**: Avoid frequent parameter changes in critical loops

## Parameter Migration

When updating parameter names or structures:

```cpp
// Handle deprecated parameters
if (this->has_parameter("old_param_name")) {
    RCLCPP_WARN(this->get_logger(), "old_param_name is deprecated, use new_param_name instead");
    // Convert old parameter to new parameter
    auto old_value = this->get_parameter("old_param_name").as_double();
    this->set_parameter(rclcpp::Parameter("new_param_name", old_value));
}
```

Understanding parameter management is crucial for creating configurable and maintainable ROS 2 applications. The next chapter will cover testing and debugging techniques.