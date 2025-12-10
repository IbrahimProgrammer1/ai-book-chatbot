---
sidebar_position: 1
title: Introduction to Gazebo Simulation
---

# Introduction to Gazebo Simulation

Gazebo is a powerful 3D simulation environment that provides realistic physics, high-quality graphics, and convenient programmatic interfaces. It's widely used in robotics for testing algorithms, robot design, and training AI systems.

## What is Gazebo?

Gazebo simulates multiple robots in a 3D environment with realistic physics and sensor models. Key features include:

- **Physics engines**: Support for ODE, Bullet, Simbody, and DART
- **Sensor simulation**: Cameras, LIDAR, IMU, GPS, and more
- **Realistic rendering**: High-quality graphics for visualization
- **Plugins**: Extensible architecture for custom functionality
- **ROS integration**: Seamless integration with ROS/ROS 2

## Basic Gazebo Concepts

### Worlds

Gazebo worlds define the environment where robots operate:

```xml
<?xml version="1.0" ?>
<sdf version="1.6">
  <world name="default">
    <!-- Include a model from the model database -->
    <include>
      <uri>model://ground_plane</uri>
    </include>

    <!-- Include a light source -->
    <include>
      <uri>model://sun</uri>
    </include>

    <!-- Custom model placement -->
    <model name="my_robot">
      <pose>0 0 0.5 0 0 0</pose>
      <include>
        <uri>/path/to/robot/model.sdf</uri>
      </include>
    </model>

    <!-- Physics parameters -->
    <physics type="ode">
      <max_step_size>0.001</max_step_size>
      <real_time_factor>1</real_time_factor>
      <real_time_update_rate>1000</real_time_update_rate>
    </physics>
  </world>
</sdf>
```

### Models

Models define the physical objects in the simulation:

```xml
<?xml version="1.0" ?>
<sdf version="1.6">
  <model name="simple_box">
    <link name="box_link">
      <pose>0 0 0.5 0 0 0</pose>
      <inertial>
        <mass>1.0</mass>
        <inertia>
          <ixx>0.1</ixx>
          <ixy>0.0</ixy>
          <ixz>0.0</ixz>
          <iyy>0.1</iyy>
          <iyz>0.0</iyz>
          <izz>0.1</izz>
        </inertia>
      </inertial>

      <collision name="box_collision">
        <geometry>
          <box>
            <size>1.0 1.0 1.0</size>
          </box>
        </geometry>
      </collision>

      <visual name="box_visual">
        <geometry>
          <box>
            <size>1.0 1.0 1.0</size>
          </box>
        </geometry>
        <material>
          <ambient>0.5 0.5 0.5 1.0</ambient>
          <diffuse>0.8 0.8 0.8 1.0</diffuse>
          <specular>0.1 0.1 0.1 1.0</specular>
        </material>
      </visual>
    </link>
  </model>
</sdf>
```

## Gazebo with ROS 2

### Gazebo ROS Packages

The `gazebo_ros_pkgs` provide ROS 2 interfaces for Gazebo:

```xml
<!-- In your URDF -->
<link name="camera_link">
  <sensor name="camera" type="camera">
    <camera>
      <horizontal_fov>1.047</horizontal_fov>
      <image>
        <width>640</width>
        <height>480</height>
        <format>R8G8B8</format>
      </image>
      <clip>
        <near>0.1</near>
        <far>100</far>
      </clip>
    </camera>
    <always_on>1</always_on>
    <update_rate>30</update_rate>
    <visualize>true</visualize>
  </sensor>
</link>
```

### Launching Gazebo with ROS 2

```python
from launch import LaunchDescription
from launch.actions import IncludeLaunchDescription
from launch.launch_description_sources import PythonLaunchDescriptionSource
from launch.substitutions import PathJoinSubstitution
from launch_ros.actions import Node
from launch_ros.substitutions import FindPackageShare

def generate_launch_description():
    world_file = PathJoinSubstitution([
        FindPackageShare('my_robot_gazebo'),
        'worlds',
        'my_world.world'
    ])

    # Launch Gazebo
    gazebo = IncludeLaunchDescription(
        PythonLaunchDescriptionSource([
            PathJoinSubstitution([
                FindPackageShare('gazebo_ros'),
                'launch',
                'gazebo.launch.py'
            ])
        ]),
        launch_arguments={
            'world': world_file,
            'verbose': 'true'
        }.items()
    )

    # Spawn robot in Gazebo
    spawn_entity = Node(
        package='gazebo_ros',
        executable='spawn_entity.py',
        arguments=[
            '-topic', '/robot_description',
            '-entity', 'my_robot'
        ],
        output='screen'
    )

    return LaunchDescription([
        gazebo,
        spawn_entity,
    ])
```

## Gazebo Plugins

Gazebo plugins extend functionality. Common plugins include:

### Differential Drive Plugin

```xml
<plugin name="differential_drive_controller" filename="libgazebo_ros_diff_drive.so">
  <ros>
    <namespace>/my_robot</namespace>
    <remapping>cmd_vel:=cmd_vel</remapping>
    <remapping>odom:=odom</remapping>
  </ros>
  <update_rate>30</update_rate>
  <left_joint>left_wheel_joint</left_joint>
  <right_joint>right_wheel_joint</right_joint>
  <wheel_separation>0.3</wheel_separation>
  <wheel_diameter>0.15</wheel_diameter>
  <max_wheel_torque>20</max_wheel_torque>
  <max_wheel_acceleration>1.0</max_wheel_acceleration>
  <publish_odom>true</publish_odom>
  <publish_odom_tf>true</publish_odom_tf>
  <publish_wheel_tf>true</publish_wheel_tf>
  <odometry_frame>odom</odometry_frame>
  <robot_base_frame>base_link</robot_base_frame>
</plugin>
```

### Camera Plugin

```xml
<plugin name="camera_controller" filename="libgazebo_ros_camera.so">
  <ros>
    <namespace>/my_robot</namespace>
    <remapping>image_raw:=camera/image_raw</remapping>
    <remapping>camera_info:=camera/camera_info</remapping>
  </ros>
  <camera_name>camera</camera_name>
  <image_topic_name>image_raw</image_topic_name>
  <camera_info_topic_name>camera_info</camera_info_topic_name>
  <frame_name>camera_link</frame_name>
  <hack_baseline>0.07</hack_baseline>
  <distortion_k1>0.0</distortion_k1>
  <distortion_k2>0.0</distortion_k2>
  <distortion_k3>0.0</distortion_k3>
  <distortion_t1>0.0</distortion_t1>
  <distortion_t2>0.0</distortion_t2>
</plugin>
```

## Simulation Control

### Programmatic Control

You can control Gazebo programmatically:

```python
import rclpy
from rclpy.node import Node
from std_msgs.msg import String
from geometry_msgs.msg import Twist
from gazebo_msgs.srv import SpawnEntity, DeleteEntity
from gazebo_msgs.msg import ModelStates
import math

class GazeboController(Node):

    def __init__(self):
        super().__init__('gazebo_controller')

        # Service clients for Gazebo
        self.spawn_client = self.create_client(SpawnEntity, '/spawn_entity')
        self.delete_client = self.create_client(DeleteEntity, '/delete_entity')

        # Publisher for robot commands
        self.cmd_vel_pub = self.create_publisher(Twist, '/cmd_vel', 10)

        # Subscriber for model states
        self.model_sub = self.create_subscription(
            ModelStates,
            '/gazebo/model_states',
            self.model_callback,
            10
        )

        self.robot_pose = None

    def model_callback(self, msg):
        """Update robot pose from Gazebo"""
        for i, name in enumerate(msg.name):
            if name == 'my_robot':
                self.robot_pose = msg.pose[i]
                break

    def move_robot(self, linear_x, angular_z):
        """Send velocity command to robot"""
        cmd = Twist()
        cmd.linear.x = linear_x
        cmd.angular.z = angular_z
        self.cmd_vel_pub.publish(cmd)

def main(args=None):
    rclpy.init(args=args)
    controller = GazeboController()

    # Example: Move robot forward
    timer = controller.create_timer(0.1, lambda: controller.move_robot(0.5, 0.0))

    try:
        rclpy.spin(controller)
    except KeyboardInterrupt:
        pass
    finally:
        controller.destroy_node()
        rclpy.shutdown()
```

## Best Practices

1. **Physics Tuning**: Adjust physics parameters for your specific use case
2. **Sensor Accuracy**: Configure sensor noise and update rates appropriately
3. **Performance**: Balance simulation quality with computational requirements
4. **Model Validation**: Test models in simulation before real-world deployment
5. **World Design**: Create worlds that match your intended operating environment

## Troubleshooting Common Issues

- **Slow Simulation**: Reduce update rates or simplify models
- **Jittery Movement**: Increase physics update rate or adjust solver parameters
- **Model Instability**: Check mass and inertia values
- **Sensor Issues**: Verify sensor mounting and parameters

Gazebo provides a powerful platform for robot development and testing. The next chapter will cover advanced simulation techniques and sensor integration.