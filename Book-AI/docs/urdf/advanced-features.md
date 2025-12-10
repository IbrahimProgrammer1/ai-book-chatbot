---
sidebar_position: 2
title: Advanced URDF Features
---

# Advanced URDF Features

This chapter covers advanced URDF concepts including transmissions, Gazebo plugins, and complex robot modeling techniques.

## Transmissions

Transmissions define how actuators interact with joints in simulation and real robots:

```xml
<?xml version="1.0"?>
<robot xmlns:xacro="http://www.ros.org/wiki/xacro" name="robot_with_transmissions">

  <!-- Simple robot model -->
  <link name="base_link">
    <visual>
      <geometry>
        <box size="0.5 0.3 0.1"/>
      </geometry>
      <material name="blue">
        <color rgba="0 0 1 1"/>
      </material>
    </visual>
  </link>

  <link name="arm_link">
    <visual>
      <geometry>
        <cylinder radius="0.02" length="0.3"/>
      </geometry>
      <material name="red">
        <color rgba="1 0 0 1"/>
      </material>
    </visual>
  </link>

  <joint name="arm_joint" type="revolute">
    <parent link="base_link"/>
    <child link="arm_link"/>
    <origin xyz="0 0 0.15" rpy="0 0 0"/>
    <axis xyz="0 1 0"/>
    <limit lower="-1.57" upper="1.57" effort="10.0" velocity="1.0"/>
  </joint>

  <!-- Transmission definition -->
  <transmission name="arm_trans">
    <type>transmission_interface/SimpleTransmission</type>
    <joint name="arm_joint">
      <hardwareInterface>hardware_interface/PositionJointInterface</hardwareInterface>
    </joint>
    <actuator name="arm_motor">
      <mechanicalReduction>1</mechanicalReduction>
      <hardwareInterface>hardware_interface/PositionJointInterface</hardwareInterface>
    </actuator>
  </transmission>

  <!-- More complex transmission for differential drive -->
  <transmission name="left_wheel_trans">
    <type>transmission_interface/SimpleTransmission</type>
    <joint name="left_wheel_joint">
      <hardwareInterface>hardware_interface/VelocityJointInterface</hardwareInterface>
    </joint>
    <actuator name="left_wheel_motor">
      <mechanicalReduction>1</mechanicalReduction>
    </actuator>
  </transmission>

  <transmission name="right_wheel_trans">
    <type>transmission_interface/SimpleTransmission</type>
    <joint name="right_wheel_joint">
      <hardwareInterface>hardware_interface/VelocityJointInterface</hardwareInterface>
    </joint>
    <actuator name="right_wheel_motor">
      <mechanicalReduction>1</mechanicalReduction>
    </actuator>
  </transmission>

</robot>
```

## Gazebo-Specific Elements

### Gazebo Plugins in URDF

```xml
<!-- Add Gazebo plugins directly in URDF -->
<gazebo>
  <!-- Control plugin -->
  <plugin name="differential_drive" filename="libgazebo_ros_diff_drive.so">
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
</gazebo>

<!-- Sensor plugin -->
<gazebo reference="camera_link">
  <sensor name="camera" type="camera">
    <always_on>true</always_on>
    <visualize>true</visualize>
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
    </plugin>
  </sensor>
</gazebo>

<!-- Material definitions for Gazebo -->
<gazebo reference="base_link">
  <material>Gazebo/Blue</material>
  <mu1>0.2</mu1>
  <mu2>0.2</mu2>
  <kp>1000000.0</kp>
  <kd>1.0</kd>
</gazebo>
```

## Complex Joint Types

### Mimic Joints

Mimic joints create dependent motion between joints:

```xml
<!-- Left gripper joint -->
<joint name="left_gripper_joint" type="revolute">
  <parent link="gripper_base"/>
  <child link="left_gripper"/>
  <origin xyz="0 0.05 0" rpy="0 0 0"/>
  <axis xyz="1 0 0"/>
  <limit lower="0" upper="0.5" effort="10.0" velocity="1.0"/>
</joint>

<!-- Right gripper joint that mimics left -->
<joint name="right_gripper_joint" type="revolute">
  <parent link="gripper_base"/>
  <child link="right_gripper"/>
  <origin xyz="0 -0.05 0" rpy="0 0 0"/>
  <axis xyz="1 0 0"/>
  <limit lower="-0.5" upper="0" effort="10.0" velocity="1.0"/>
  <mimic joint="left_gripper_joint" multiplier="-1" offset="0"/>
</joint>

<!-- Gazebo plugin for mimic joint -->
<gazebo>
  <plugin name="mimic_joint_plugin" filename="libgazebo_ros_control.so">
    <!-- Plugin configuration -->
  </plugin>
</gazebo>
```

### Fixed Joints and Virtual Links

```xml
<!-- Tool frame for end-effector -->
<joint name="tool_frame_joint" type="fixed">
  <parent link="ee_link"/>
  <child link="tool_frame"/>
  <origin xyz="0 0 0.1" rpy="0 0 0"/>
</joint>

<link name="tool_frame">
  <!-- Empty link for tool frame -->
</link>
```

## Advanced Xacro Features

### Conditional Xacro

```xml
<?xml version="1.0"?>
<robot xmlns:xacro="http://www.ros.org/wiki/xacro" name="conditional_robot">

  <!-- Define properties -->
  <xacro:property name="has_lidar" value="true"/>
  <xacro:property name="has_camera" value="false"/>

  <!-- Base link -->
  <link name="base_link">
    <visual>
      <geometry>
        <box size="0.5 0.3 0.1"/>
      </geometry>
    </visual>
  </link>

  <!-- Conditionally include sensors -->
  <xacro:if value="${has_lidar}">
    <link name="lidar_link">
      <visual>
        <geometry>
          <cylinder radius="0.05" length="0.05"/>
        </geometry>
      </visual>
    </link>

    <joint name="lidar_joint" type="fixed">
      <parent link="base_link"/>
      <child link="lidar_link"/>
      <origin xyz="0.2 0 0.1" rpy="0 0 0"/>
    </joint>
  </xacro:if>

  <xacro:unless value="${has_camera}">
    <!-- This won't be included since has_camera is false -->
    <link name="camera_link">
      <visual>
        <geometry>
          <box size="0.05 0.05 0.02"/>
        </geometry>
      </visual>
    </link>
  </xacro:unless>

  <!-- Include other files -->
  <xacro:include filename="$(find my_robot_description)/urdf/wheel.urdf.xacro"/>

  <!-- Use included macro -->
  <xacro:wheel prefix="front_left" parent="base_link"
               xyz="0.2 0.15 0" rpy="0 0 0"/>

</robot>
```

### Math Expressions in Xacro

```xml
<xacro:property name="pi" value="3.1415926535897931"/>
<xacro:property name="wheelbase" value="0.3"/>
<xacro:property name="track" value="0.25"/>

<!-- Calculate positions using math -->
<link name="front_right_wheel">
  <visual>
    <origin xyz="0 0 0" rpy="${pi/2} 0 0"/>
    <geometry>
      <cylinder radius="0.05" length="0.05"/>
    </geometry>
  </visual>
</link>

<joint name="front_right_joint" type="continuous">
  <parent link="base_link"/>
  <child link="front_right_wheel"/>
  <origin xyz="${wheelbase/2} ${-track/2} 0" rpy="0 0 0"/>
  <axis xyz="0 1 0"/>
</joint>
```

## Robot State Publisher Integration

For proper TF tree publishing:

```xml
<!-- Joint state publisher configuration -->
<node name="robot_state_publisher" pkg="robot_state_publisher" type="robot_state_publisher">
  <param name="publish_frequency" value="50.0"/>
  <param name="use_tf_static" value="true"/>
  <param name="ignore_timestamp" value="false"/>
</node>
```

## Best Practices for Complex URDFs

### Modular Design

```xml
<!-- base.urdf.xacro -->
<xacro:macro name="robot_base" params="prefix parent *origin">
  <joint name="${prefix}_base_joint" type="fixed">
    <xacro:insert_block name="origin"/>
    <parent link="${parent}"/>
    <child link="${prefix}_base_link"/>
  </joint>

  <link name="${prefix}_base_link">
    <visual>
      <geometry>
        <box size="0.3 0.2 0.1"/>
      </geometry>
    </visual>
  </link>
</xacro:macro>

<!-- arm.urdf.xacro -->
<xacro:macro name="robot_arm" params="prefix parent *origin">
  <!-- Arm definition -->
</xacro:macro>

<!-- Complete robot -->
<robot name="modular_robot" xmlns:xacro="http://www.ros.org/wiki/xacro">
  <link name="world"/>

  <xacro:robot_base prefix="main" parent="world">
    <origin xyz="0 0 0" rpy="0 0 0"/>
  </xacro:robot_base>

  <xacro:robot_arm prefix="manipulator" parent="main_base_link">
    <origin xyz="0.15 0 0.05" rpy="0 0 0"/>
  </xacro:robot_arm>
</robot>
```

### Validation and Testing

```bash
# Validate URDF
check_urdf my_robot.urdf

# Check joint limits
ros2 run urdf_parser joint_limits my_robot.urdf

# Visualize in RViz
ros2 run rviz2 rviz2
```

## Troubleshooting Common Issues

- **Invalid URDF**: Use `check_urdf` to validate syntax
- **Missing Transmissions**: Add transmission elements for controllers
- **Inertia Issues**: Use proper mass and inertia values
- **Joint Limits**: Define appropriate joint limits
- **Gazebo Plugins**: Ensure plugins are properly configured

Advanced URDF features enable the creation of complex, realistic robot models. The next chapter will cover integration with ROS 2 and simulation environments.