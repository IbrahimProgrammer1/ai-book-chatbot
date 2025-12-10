---
sidebar_position: 2
title: ROS 2 Nodes and Communication
---

# ROS 2 Nodes and Communication

Understanding how nodes communicate is fundamental to developing ROS 2 applications. This chapter covers the different communication patterns and how to implement them effectively.

## Node Implementation Patterns

### C++ Implementation

Here's a more comprehensive example of a ROS 2 node in C++:

```cpp
#include "rclcpp/rclcpp.hpp"
#include "std_msgs/msg/string.hpp"
#include "geometry_msgs/msg/twist.hpp"
#include "sensor_msgs/msg/laser_scan.hpp"

class RobotController : public rclcpp::Node
{
public:
  RobotController() : Node("robot_controller")
  {
    // Publisher for robot commands
    cmd_vel_publisher_ = this->create_publisher<geometry_msgs::msg::Twist>(
      "/cmd_vel", 10);

    // Subscriber for sensor data
    laser_subscriber_ = this->create_subscription<sensor_msgs::msg::LaserScan>(
      "/scan", 10,
      std::bind(&RobotController::laser_callback, this, std::placeholders::_1));

    // Timer for control loop
    control_timer_ = this->create_wall_timer(
      50ms, std::bind(&RobotController::control_loop, this));

    RCLCPP_INFO(this->get_logger(), "Robot controller initialized");
  }

private:
  void laser_callback(const sensor_msgs::msg::LaserScan::SharedPtr msg)
  {
    // Store latest laser scan data
    latest_scan_ = *msg;
  }

  void control_loop()
  {
    geometry_msgs::msg::Twist cmd_vel;

    // Simple obstacle avoidance
    if (has_obstacle_ahead()) {
      cmd_vel.linear.x = 0.0;
      cmd_vel.angular.z = 0.5; // Turn right
    } else {
      cmd_vel.linear.x = 0.2;  // Move forward
      cmd_vel.angular.z = 0.0;
    }

    cmd_vel_publisher_->publish(cmd_vel);
  }

  bool has_obstacle_ahead()
  {
    if (latest_scan_.ranges.empty()) return false;

    // Check middle portion of scan for obstacles
    int mid = latest_scan_.ranges.size() / 2;
    int range = 50; // Check 50 points around center

    for (int i = mid - range; i < mid + range && i < latest_scan_.ranges.size(); ++i) {
      if (i >= 0 && latest_scan_.ranges[i] < 1.0) { // Obstacle within 1m
        return true;
      }
    }
    return false;
  }

  rclcpp::Publisher<geometry_msgs::msg::Twist>::SharedPtr cmd_vel_publisher_;
  rclcpp::Subscription<sensor_msgs::msg::LaserScan>::SharedPtr laser_subscriber_;
  rclcpp::TimerBase::SharedPtr control_timer_;
  sensor_msgs::msg::LaserScan latest_scan_;
};
```

### Python Implementation

Here's the same functionality in Python:

```python
import rclpy
from rclpy.node import Node
from geometry_msgs.msg import Twist
from sensor_msgs.msg import LaserScan
import math

class RobotController(Node):

    def __init__(self):
        super().__init__('robot_controller')

        # Publisher for robot commands
        self.cmd_vel_publisher = self.create_publisher(Twist, '/cmd_vel', 10)

        # Subscriber for sensor data
        self.laser_subscriber = self.create_subscription(
            LaserScan,
            '/scan',
            self.laser_callback,
            10)

        # Timer for control loop
        self.control_timer = self.create_timer(0.05, self.control_loop)  # 50ms

        self.latest_scan = None
        self.get_logger().info('Robot controller initialized')

    def laser_callback(self, msg):
        """Store latest laser scan data"""
        self.latest_scan = msg

    def control_loop(self):
        """Main control loop"""
        cmd_vel = Twist()

        if self.has_obstacle_ahead():
            cmd_vel.linear.x = 0.0
            cmd_vel.angular.z = 0.5  # Turn right
        else:
            cmd_vel.linear.x = 0.2   # Move forward
            cmd_vel.angular.z = 0.0

        self.cmd_vel_publisher.publish(cmd_vel)

    def has_obstacle_ahead(self):
        """Check if there's an obstacle ahead"""
        if self.latest_scan is None or len(self.latest_scan.ranges) == 0:
            return False

        # Check middle portion of scan for obstacles
        mid = len(self.latest_scan.ranges) // 2
        range_size = 50  # Check 50 points around center

        start_idx = max(0, mid - range_size)
        end_idx = min(len(self.latest_scan.ranges), mid + range_size)

        for i in range(start_idx, end_idx):
            if 0 < self.latest_scan.ranges[i] < 1.0:  # Obstacle within 1m
                return True
        return False


def main(args=None):
    rclpy.init(args=args)
    robot_controller = RobotController()

    try:
        rclpy.spin(robot_controller)
    except KeyboardInterrupt:
        pass
    finally:
        robot_controller.destroy_node()
        rclpy.shutdown()


if __name__ == '__main__':
    main()
```

## Communication Patterns

### Publisher-Subscriber Pattern

The pub-sub pattern is the most common in ROS 2:

```python
# Publisher example
publisher = node.create_publisher(String, 'topic_name', 10)

msg = String()
msg.data = 'Hello World'
publisher.publish(msg)

# Subscriber example
def callback(msg):
    print(f'Received: {msg.data}')

subscriber = node.create_subscription(String, 'topic_name', callback, 10)
```

### Service-Client Pattern

For request-response communication:

```cpp
// Service server
auto service = this->create_service<AddTwoInts>(
  "add_two_ints",
  [this](const AddTwoInts::Request::SharedPtr request,
         AddTwoInts::Response::SharedPtr response) {
    response->sum = request->a + request->b;
    RCLCPP_INFO(this->get_logger(), "Incoming request: %d + %d = %d",
                request->a, request->b, response->sum);
  });

// Service client
auto client = this->create_client<AddTwoInts>("add_two_ints");
while (!client->wait_for_service(1s)) {
  if (!rclcpp::ok()) {
    RCLCPP_ERROR(this->get_logger(), "Interrupted while waiting for service");
    return;
  }
  RCLCPP_INFO(this->get_logger(), "Service not available, waiting again...");
}

auto request = std::make_shared<AddTwoInts::Request>();
request->a = 2;
request->b = 3;

auto future = client->async_send_request(request);
```

### Action Pattern

For long-running tasks with feedback:

```python
from rclpy.action import ActionServer, GoalResponse, CancelResponse
from rclpy.callback_groups import ReentrantCallbackGroup
from nav2_msgs.action import NavigateToPose

class NavigationActionServer(Node):

    def __init__(self):
        super().__init__('navigation_action_server')
        self._action_server = ActionServer(
            self,
            NavigateToPose,
            'navigate_to_pose',
            self.execute_callback,
            goal_callback=self.goal_callback,
            cancel_callback=self.cancel_callback,
            callback_group=ReentrantCallbackGroup())

    def goal_callback(self, goal_request):
        """Accept or reject a goal request."""
        self.get_logger().info('Received goal request')
        return GoalResponse.ACCEPT

    def cancel_callback(self, goal_handle):
        """Accept or reject a cancellation request."""
        self.get_logger().info('Received cancel request')
        return CancelResponse.ACCEPT

    async def execute_callback(self, goal_handle):
        """Execute the goal."""
        self.get_logger().info('Executing goal...')

        feedback_msg = NavigateToPose.Feedback()

        # Simulate navigation
        for i in range(0, 100):
            if goal_handle.is_cancel_requested:
                goal_handle.canceled()
                self.get_logger().info('Goal canceled')
                return NavigateToPose.Result()

            # Publish feedback
            feedback_msg.current_pose = get_current_pose()  # Implementation needed
            goal_handle.publish_feedback(feedback_msg)

            # Simulate work
            await asyncio.sleep(0.1)

        goal_handle.succeed()
        result = NavigateToPose.Result()
        result.result = True
        self.get_logger().info('Goal succeeded')
        return result
```

## Quality of Service Settings

QoS profiles allow fine-tuning communication behavior:

```cpp
// Reliable communication
rclcpp::QoS reliable_qos(10);
reliable_qos.reliability(RMW_QOS_POLICY_RELIABILITY_RELIABLE);
reliable_qos.durability(RMW_QOS_POLICY_DURABILITY_VOLATILE);

// Best effort for sensor data
rclcpp::QoS best_effort_qos(10);
best_effort_qos.reliability(RMW_QOS_POLICY_RELIABILITY_BEST_EFFORT);
best_effort_qos.durability(RMW_QOS_POLICY_DURABILITY_VOLATILE);

// Keep last N messages
rclcpp::QoS keep_last_qos(rclcpp::KeepLast(5));
```

## Launch Files

Launch files allow starting multiple nodes together:

```python
from launch import LaunchDescription
from launch_ros.actions import Node

def generate_launch_description():
    return LaunchDescription([
        Node(
            package='my_robot_package',
            executable='robot_controller',
            name='robot_controller',
            parameters=[
                {'param_name': 'param_value'},
            ],
            remappings=[
                ('original_topic', 'new_topic'),
            ]
        ),
        Node(
            package='my_robot_package',
            executable='sensor_processor',
            name='sensor_processor',
        ),
    ])
```

Understanding these communication patterns is essential for building well-structured ROS 2 applications. The next chapter will cover parameter management and configuration.