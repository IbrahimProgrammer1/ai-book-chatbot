---
sidebar_position: 1
title: Introduction to ROS 2
---

# Introduction to ROS 2

The Robot Operating System 2 (ROS 2) is a flexible framework for writing robot software. It's a collection of tools, libraries, and conventions that aim to simplify the task of creating complex and robust robot behavior across a wide variety of robot platforms.

## What is ROS 2?

ROS 2 is the evolution of the original ROS (Robot Operating System) designed to address the needs of commercial robotics applications. Unlike the original ROS, ROS 2 is designed to be:

- **Production-ready** - Robust, secure, and reliable
- **Real-time capable** - Suitable for time-critical applications
- **Multi-platform** - Runs on Linux, Windows, and macOS
- **DDS-based** - Uses Data Distribution Service for communication

## Key Concepts

### Nodes
Nodes are individual processes that perform computation. ROS 2 is designed to have many nodes that work together to accomplish complex tasks.

```cpp
#include "rclcpp/rclcpp.hpp"

class MinimalPublisher : public rclcpp::Node
{
public:
  MinimalPublisher()
  : Node("minimal_publisher"), count_(0)
  {
    publisher_ = this->create_publisher<std_msgs::msg::String>("topic", 10);
    timer_ = this->create_wall_timer(
      500ms, std::bind(&MinimalPublisher::timer_callback, this));
  }

private:
  void timer_callback()
  {
    auto message = std_msgs::msg::String();
    message.data = "Hello, world! " + std::to_string(count_++);
    RCLCPP_INFO(this->get_logger(), "Publishing: '%s'", message.data.c_str());
    publisher_->publish(message);
  }
  rclcpp::TimerBase::SharedPtr timer_;
  rclcpp::Publisher<std_msgs::msg::String>::SharedPtr publisher_;
  size_t count_;
};
```

### Topics
Topics are named buses over which nodes exchange messages. Each topic has a type associated with it, and nodes can subscribe to or publish to topics.

### Services
Services provide a request/reply interaction between nodes. A service request is sent to a service, which processes the request and sends back a response.

```python
from example_interfaces.srv import AddTwoInts
import rclpy
from rclpy.node import Node

class MinimalService(Node):

    def __init__(self):
        super().__init__('minimal_service')
        self.srv = self.create_service(AddTwoInts, 'add_two_ints', self.add_two_ints_callback)

    def add_two_ints_callback(self, request, response):
        response.sum = request.a + request.b
        self.get_logger().info('Incoming request\na: %d b: %d' % (request.a, request.b))
        return response
```

### Actions
Actions are used for long-running tasks that may be preempted. They extend the service concept by allowing continuous feedback and the ability to cancel requests.

## Installation

ROS 2 supports multiple distributions. At the time of writing, the latest stable distribution is Humble Hawksbill (Ubuntu 22.04) or Iron Irwini (Ubuntu 22.04).

## Package Structure

ROS 2 packages follow a standard structure:

```
my_robot_package/
├── CMakeLists.txt
├── package.xml
├── src/
│   └── my_node.cpp
├── include/
│   └── my_robot_package/
│       └── my_header.h
├── launch/
│   └── my_launch_file.launch.py
└── config/
    └── params.yaml
```

## DDS Middleware

ROS 2 uses DDS (Data Distribution Service) as its underlying communication middleware. Different DDS implementations can be used:

- Fast DDS (default)
- Cyclone DDS
- RTI Connext DDS

## Quality of Service (QoS)

QoS settings allow fine-tuning of communication behavior:

```cpp
rclcpp::QoS qos_profile(10);
qos_profile.reliability(RMW_QOS_POLICY_RELIABILITY_RELIABLE);
qos_profile.durability(RMW_QOS_POLICY_DURABILITY_TRANSIENT_LOCAL);
```

## Next Steps

In the following chapters, we'll dive deeper into creating ROS 2 packages, writing nodes, and integrating with hardware. Understanding these foundational concepts is crucial for building robust robotic systems with ROS 2.