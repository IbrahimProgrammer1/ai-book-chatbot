# ROS 2 Interface Contracts: Physical AI & Humanoid Robotics Book

## Overview
This document defines the ROS 2 interfaces (messages, services, and actions) that will be used throughout the Physical AI & Humanoid Robotics book. These interfaces enable communication between different components in the robotic systems described in the book.

## Message Types

### 1. HumanoidJointState.msg
**Purpose**: Represents the state of joints in a humanoid robot

```
# Joint names in order: left_leg, right_leg, left_arm, right_arm, head, torso
string[] name
float64[] position
float64[] velocity
float64[] effort
```

### 2. HumanoidCommand.msg
**Purpose**: Command structure for humanoid robot movement

```
# Command for different body parts
geometry_msgs/Twist base_movement
sensor_msgs/JointState joint_commands
std_msgs/Float64MultiArray gait_pattern
string behavior_mode  # "walk", "stand", "sit", "dance", etc.
```

### 3. PerceptionData.msg
**Purpose**: Aggregated perception data from various sensors

```
sensor_msgs/Image[] camera_images
sensor_msgs/LaserScan[] lidar_scans
sensor_msgs/PointCloud2 point_cloud
sensor_msgs/Imu imu_data
geometry_msgs/Vector3Stamped[] object_positions
string[] object_labels
float64[] confidence_scores
```

### 4. VoiceCommand.msg
**Purpose**: Voice command processed by the VLA pipeline

```
string command_text
float64 confidence
string intent  # "move", "grasp", "speak", "navigate", etc.
string[] parameters  # Additional parameters for the command
std_msgs/Header header
```

## Service Types

### 1. ExecuteBehavior.srv
**Purpose**: Service to execute predefined behaviors on the humanoid robot

**Request**:
```
string behavior_name  # Name of the behavior to execute
float64[] parameters  # Parameters for the behavior
bool blocking  # Whether to wait for completion
```

**Response**:
```
bool success
string message
float64 execution_time
```

### 2. LoadHumanoidModel.srv
**Purpose**: Service to load a humanoid robot model into simulation

**Request**:
```
string model_name  # Name of the model to load
string model_path  # Path to the URDF/XACRO file
geometry_msgs/Pose initial_pose
bool spawn_in_sim  # Whether to spawn in simulation
```

**Response**:
```
bool success
string message
string robot_name
```

### 3. ValidatePath.srv
**Purpose**: Service to validate a navigation path in the environment

**Request**:
```
nav_msgs/Path path
string robot_model  # Model to validate with
float64 robot_radius  # Robot's collision radius
```

**Response**:
```
bool is_valid
string message
float64[] collision_points  # Points where path intersects obstacles
```

## Action Types

### 1. NavigateToPose.action
**Purpose**: Action for navigating the humanoid robot to a specific pose

**Goal**:
```
geometry_msgs/PoseStamped target_pose
float64[] tolerance  # Position and orientation tolerance
string navigation_mode  # "planned", "reactive", "learning_based"
```

**Result**:
```
bool success
string message
float64 execution_time
nav_msgs/Path path_taken
```

**Feedback**:
```
string status  # "planning", "executing", "avoiding_obstacles", etc.
geometry_msgs/PoseStamped current_pose
geometry_msgs/PoseStamped remaining_waypoint
float64 distance_remaining
float64[] path_progress  # [0.0 to 1.0] for each segment
```

### 2. ExecuteManipulation.action
**Purpose**: Action for executing manipulation tasks with humanoid arms

**Goal**:
```
geometry_msgs/PoseStamped[] target_poses  # Target poses for end effectors
string arm_selection  # "left", "right", "both", "auto"
string grasp_type  # "power", "precision", "pinch", etc.
float64 grasp_force  # Force to apply during grasp
```

**Result**:
```
bool success
string message
sensor_msgs/JointState final_joint_state
geometry_msgs/PoseStamped[] actual_end_poses
```

**Feedback**:
```
string status  # "approaching", "grasping", "lifting", "moving", "releasing"
float64[] joint_progress  # Progress of each joint toward target
geometry_msgs/PoseStamped[] current_end_poses
string[] error_messages
```

## Standard Interfaces Used

The book will also make use of standard ROS 2 interfaces:

### Standard Messages
- `std_msgs/*` - Basic data types
- `geometry_msgs/*` - Geometric primitives (Point, Pose, Twist, etc.)
- `sensor_msgs/*` - Sensor data (Image, LaserScan, JointState, etc.)
- `nav_msgs/*` - Navigation messages (Path, OccupancyGrid, Odometry, etc.)
- `trajectory_msgs/*` - Trajectory definitions

### Standard Services
- `std_srvs/*` - Standard services (Empty, Trigger, SetBool, etc.)
- `tf2_msgs/*` - Transform services

### Standard Actions
- `control_msgs/*` - Joint trajectory control
- `move_base_msgs/*` - Navigation actions

## Quality Validation

All interfaces defined in this contract will be validated by:
1. Creating ROS 2 packages with these message definitions
2. Generating code in Python and C++
3. Testing communication between nodes using these interfaces
4. Ensuring compatibility with the simulation environments (Gazebo and Isaac Sim)
5. Verifying integration with VLA pipeline components

## Implementation Notes

- All custom message types will be defined in the `physical_ai_msgs` package
- Message definitions will follow ROS 2 conventions and best practices
- Services will include appropriate error handling and status reporting
- Actions will provide meaningful feedback during execution
- All interfaces will be documented with examples in the corresponding book modules