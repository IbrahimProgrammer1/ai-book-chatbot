---
sidebar_position: 2
title: Advanced Gazebo Simulation Techniques
---

# Advanced Gazebo Simulation Techniques

This chapter covers advanced simulation techniques including custom plugins, complex environments, and performance optimization.

## Custom Gazebo Plugins

### Custom Model Plugin Example

```cpp
#include <gazebo/gazebo.hh>
#include <gazebo/physics/physics.hh>
#include <gazebo/common/common.hh>
#include <ignition/math/Vector3.hh>

namespace gazebo
{
  class CustomController : public ModelPlugin
  {
    public: void Load(physics::ModelPtr _model, sdf::ElementPtr _sdf)
    {
      // Store the model pointer for convenience
      this->model = _model;

      // Get parameters from SDF
      if (_sdf->HasElement("wheel_separation"))
        this->wheelSep = _sdf->Get<double>("wheel_separation");
      else
        this->wheelSep = 0.3; // default value

      if (_sdf->HasElement("wheel_radius"))
        this->wheelRadius = _sdf->Get<double>("wheel_radius");
      else
        this->wheelRadius = 0.1; // default value

      // Listen to the update event. This event is broadcast every
      // simulation iteration.
      this->updateConnection = event::Events::ConnectWorldUpdateBegin(
          std::bind(&CustomController::OnUpdate, this));

      gzmsg << "CustomController loaded for model: " << _model->GetName() << std::endl;
    }

    // Called by the world update start event
    public: void OnUpdate()
    {
      // Apply a small linear velocity to the model
      this->model->SetLinearVel(ignition::math::Vector3d(0.3, 0, 0));
      this->model->SetAngularVel(ignition::math::Vector3d(0.0, 0.0, 0.0));
    }

    // Pointer to the model
    private: physics::ModelPtr model;

    // Parameters
    private: double wheelSep;
    private: double wheelRadius;

    // Pointer to the update event connection
    private: event::ConnectionPtr updateConnection;
  };

  // Register this plugin with the simulator
  GZ_REGISTER_MODEL_PLUGIN(CustomController)
}
```

### SDF for Custom Plugin

```xml
<?xml version="1.0" ?>
<sdf version="1.6">
  <model name="custom_robot">
    <link name="chassis">
      <pose>0 0 0.1 0 0 0</pose>
      <collision name="collision">
        <geometry>
          <box>
            <size>0.5 0.3 0.2</size>
          </box>
        </geometry>
      </collision>
      <visual name="visual">
        <geometry>
          <box>
            <size>0.5 0.3 0.2</size>
          </box>
        </geometry>
      </visual>
    </link>

    <plugin name="custom_controller" filename="libCustomController.so">
      <wheel_separation>0.3</wheel_separation>
      <wheel_radius>0.1</wheel_radius>
    </plugin>
  </model>
</sdf>
```

## Advanced Sensor Simulation

### Custom Sensor Plugin

```cpp
#include <gazebo/sensors/sensors.hh>
#include <gazebo/transport/transport.hh>
#include <gazebo/msgs/msgs.hh>
#include <sdf/sdf.hh>
#include <ros/ros.h>
#include <sensor_msgs/LaserScan.h>

namespace gazebo
{
  class CustomLidar : public SensorPlugin
  {
    public: virtual void Load(sensors::SensorPtr _sensor, sdf::ElementPtr _sdf)
    {
      // Get the parent sensor
      this->parentSensor = std::dynamic_pointer_cast<sensors::RaySensor>(_sensor);

      if (!this->parentSensor)
      {
        gzerr << "CustomLidar requires a Ray sensor as its parent.\n";
        return;
      }

      // Initialize ROS
      if (!ros::isInitialized())
      {
        int argc = 0;
        char** argv = NULL;
        ros::init(argc, argv, "gazebo_custom_lidar",
                  ros::init_options::NoSigintHandler);
      }

      this->rosNode.reset(new ros::NodeHandle("gazebo_custom_lidar"));

      // Create ROS publisher
      this->rosPub = this->rosNode->advertise<sensor_msgs::LaserScan>(
          "/custom_laser_scan", 1);

      // Connect to the sensor update event
      this->updateConnection = this->parentSensor->ConnectUpdated(
          std::bind(&CustomLidar::OnUpdate, this));

      // Make sure the parent sensor is active
      this->parentSensor->SetActive(true);
    }

    public: void OnUpdate()
    {
      // Get sensor data
      msgs::LaserScanStamped laserMsg = this->parentSensor->LaserShape()->Scan();

      // Convert to ROS message
      sensor_msgs::LaserScan rosMsg;
      rosMsg.header.stamp = ros::Time::now();
      rosMsg.header.frame_id = this->parentSensor->ParentName();

      rosMsg.angle_min = laserMsg.scan().angle_min();
      rosMsg.angle_max = laserMsg.scan().angle_max();
      rosMsg.angle_increment = laserMsg.scan().angle_step();
      rosMsg.time_increment = 0;
      rosMsg.scan_time = 0;
      rosMsg.range_min = laserMsg.scan().range_min();
      rosMsg.range_max = laserMsg.scan().range_max();

      // Copy ranges
      for (int i = 0; i < laserMsg.scan().ranges_size(); ++i)
      {
        rosMsg.ranges.push_back(laserMsg.scan().ranges(i));
      }

      // Publish the message
      this->rosPub.publish(rosMsg);
    }

    private: sensors::RaySensorPtr parentSensor;
    private: ros::NodeHandlePtr rosNode;
    private: ros::Publisher rosPub;
    private: event::ConnectionPtr updateConnection;
  };

  GZ_REGISTER_SENSOR_PLUGIN(CustomLidar)
}
```

## Complex World Environments

### Multi-Room World

```xml
<?xml version="1.0" ?>
<sdf version="1.6">
  <world name="multi_room_world">
    <!-- Ground plane -->
    <include>
      <uri>model://ground_plane</uri>
    </include>

    <!-- Sun -->
    <include>
      <uri>model://sun</uri>
    </include>

    <!-- Room 1 -->
    <model name="room1_wall1">
      <pose>-3 0 1.5 0 0 0</pose>
      <link name="link">
        <collision name="collision">
          <geometry>
            <box>
              <size>0.1 6 3</size>
            </box>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <box>
              <size>0.1 6 3</size>
            </box>
          </geometry>
          <material>
            <ambient>0.8 0.8 0.8 1</ambient>
            <diffuse>0.8 0.8 0.8 1</diffuse>
          </material>
        </visual>
        <self_collide>0</self_collide>
        <kinematic>0</kinematic>
        <gravity>1</gravity>
      </link>
    </model>

    <!-- Room 2 -->
    <model name="room2_wall1">
      <pose>3 0 1.5 0 0 0</pose>
      <link name="link">
        <collision name="collision">
          <geometry>
            <box>
              <size>0.1 6 3</size>
            </box>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <box>
              <size>0.1 6 3</size>
            </box>
          </geometry>
          <material>
            <ambient>0.8 0.8 0.8 1</ambient>
            <diffuse>0.8 0.8 0.8 1</diffuse>
          </material>
        </visual>
      </link>
    </model>

    <!-- Connecting corridor -->
    <model name="corridor">
      <pose>0 -3 1.5 0 0 0</pose>
      <link name="link">
        <collision name="collision">
          <geometry>
            <box>
              <size>2 0.1 3</size>
            </box>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <box>
              <size>2 0.1 3</size>
            </box>
          </geometry>
        </visual>
      </link>
    </model>

    <!-- Furniture -->
    <model name="table">
      <pose>1 1 0.4 0 0 0</pose>
      <include>
        <uri>model://table</uri>
      </include>
    </model>

    <!-- Physics configuration -->
    <physics type="ode">
      <max_step_size>0.001</max_step_size>
      <real_time_factor>1</real_time_factor>
      <real_time_update_rate>1000</real_time_update_rate>
      <ode>
        <solver>
          <type>quick</type>
          <iters>10</iters>
          <sor>1.3</sor>
        </solver>
        <constraints>
          <cfm>0.000001</cfm>
          <erp>0.2</erp>
          <contact_max_correcting_vel>100</contact_max_correcting_vel>
          <contact_surface_layer>0.001</contact_surface_layer>
        </constraints>
      </ode>
    </physics>

    <!-- GUI configuration -->
    <gui fullscreen="0">
      <camera name="user_camera">
        <pose>-5 -5 5 0 0.8 1.5708</pose>
      </camera>
    </gui>
  </world>
</sdf>
```

## Performance Optimization

### Physics Optimization

```xml
<physics type="ode">
  <!-- Smaller step size for accuracy, larger for performance -->
  <max_step_size>0.01</max_step_size>

  <!-- Balance between real-time performance and simulation speed -->
  <real_time_factor>1.0</real_time_factor>

  <!-- Update rate affects both performance and accuracy -->
  <real_time_update_rate>100</real_time_update_rate>

  <ode>
    <solver>
      <!-- Use "world" for better performance with many objects -->
      <type>world</type>
      <iters>50</iters>
      <sor>1.3</sor>
    </solver>
    <constraints>
      <cfm>0.000001</cfm>
      <erp>0.2</erp>
      <contact_max_correcting_vel>100</contact_max_correcting_vel>
      <contact_surface_layer>0.001</contact_surface_layer>
    </constraints>
  </ode>
</physics>
```

### Model Simplification for Performance

```xml
<!-- High-detail model for visualization -->
<visual name="visual">
  <geometry>
    <mesh filename="meshes/detailed_model.dae"/>
  </geometry>
</visual>

<!-- Simplified collision mesh for physics -->
<collision name="collision">
  <geometry>
    <mesh filename="meshes/simplified_collision.stl"/>
  </geometry>
</collision>

<!-- Or use simple shapes for collision -->
<collision name="collision">
  <geometry>
    <compound>
      <box>
        <size>0.1 0.1 0.1</size>
      </box>
      <cylinder>
        <radius>0.05</radius>
        <length>0.2</length>
      </cylinder>
    </compound>
  </geometry>
</collision>
```

## Dynamic Object Spawning

### Programmatic Spawning

```python
#!/usr/bin/env python3

import rospy
from gazebo_msgs.srv import SpawnModel, SpawnModelRequest
from geometry_msgs.msg import Pose
from std_msgs.msg import String
import xml.etree.ElementTree as ET

def spawn_object():
    rospy.init_node('object_spawner', anonymous=True)

    # Wait for spawn service
    rospy.wait_for_service('/gazebo/spawn_sdf_model')

    try:
        spawn_service = rospy.ServiceProxy('/gazebo/spawn_sdf_model', SpawnModel)

        # Define a simple object SDF
        object_sdf = '''
        <sdf version="1.6">
          <model name="dynamic_object">
            <pose>1 0 0.5 0 0 0</pose>
            <link name="object_link">
              <inertial>
                <mass>0.1</mass>
                <inertia>
                  <ixx>0.001</ixx>
                  <ixy>0</ixy>
                  <ixz>0</ixz>
                  <iyy>0.001</iyy>
                  <iyz>0</iyz>
                  <izz>0.001</izz>
                </inertia>
              </inertial>
              <collision name="collision">
                <geometry>
                  <box>
                    <size>0.1 0.1 0.1</size>
                  </box>
                </geometry>
              </collision>
              <visual name="visual">
                <geometry>
                  <box>
                    <size>0.1 0.1 0.1</size>
                  </box>
                </geometry>
                <material>
                  <ambient>1 0 0 1</ambient>
                  <diffuse>1 0 0 1</diffuse>
                </material>
              </visual>
            </link>
          </model>
        </sdf>
        '''

        # Set spawn pose
        pose = Pose()
        pose.position.x = 1.0
        pose.position.y = 0.0
        pose.position.z = 0.5

        # Spawn the model
        response = spawn_service(
            model_name='dynamic_object',
            model_xml=object_sdf,
            robot_namespace='',
            initial_pose=pose,
            reference_frame='world'
        )

        if response.success:
            rospy.loginfo("Object spawned successfully!")
        else:
            rospy.logerr(f"Failed to spawn object: {response.status_message}")

    except rospy.ServiceException as e:
        rospy.logerr(f"Service call failed: {e}")

if __name__ == '__main__':
    spawn_object()
```

## Advanced Simulation Scenarios

### Multi-Robot Simulation

```xml
<?xml version="1.0" ?>
<sdf version="1.6">
  <world name="multi_robot_world">
    <include>
      <uri>model://ground_plane</uri>
    </include>
    <include>
      <uri>model://sun</uri>
    </include>

    <!-- Robot 1 -->
    <model name="robot1">
      <pose>-2 0 0.1 0 0 0</pose>
      <include>
        <uri>/path/to/robot_model.sdf</uri>
      </include>
    </model>

    <!-- Robot 2 -->
    <model name="robot2">
      <pose>2 0 0.1 0 0 0</pose>
      <include>
        <uri>/path/to/robot_model.sdf</uri>
      </include>
    </model>

    <!-- Communication simulation -->
    <plugin name="communication_plugin" filename="libCommunicationPlugin.so">
      <robot1_name>robot1</robot1_name>
      <robot2_name>robot2</robot2_name>
      <communication_range>10.0</communication_range>
    </plugin>

    <physics type="ode">
      <max_step_size>0.001</max_step_size>
      <real_time_factor>1</real_time_factor>
      <real_time_update_rate>1000</real_time_update_rate>
    </physics>
  </world>
</sdf>
```

## Simulation Testing Framework

### Automated Testing

```python
#!/usr/bin/env python3

import rospy
import unittest
from gazebo_msgs.srv import GetModelState
from geometry_msgs.msg import Point
import time

class TestRobotSimulation(unittest.TestCase):

    @classmethod
    def setUpClass(cls):
        rospy.init_node('test_robot_simulation', anonymous=True)
        rospy.wait_for_service('/gazebo/get_model_state')
        cls.get_model_state = rospy.ServiceProxy('/gazebo/get_model_state', GetModelState)

    def test_robot_spawned(self):
        """Test that robot exists in simulation"""
        try:
            response = self.get_model_state('my_robot', 'world')
            self.assertTrue(response.success, "Robot model state service failed")
            self.assertIsNotNone(response.pose, "Robot pose is None")
        except rospy.ServiceException as e:
            self.fail(f"Service call failed: {e}")

    def test_robot_moving(self):
        """Test that robot can move"""
        # Get initial position
        initial_response = self.get_model_state('my_robot', 'world')
        initial_pos = initial_response.pose.position

        # Wait for movement (assuming robot controller is active)
        time.sleep(2.0)

        # Get new position
        final_response = self.get_model_state('my_robot', 'world')
        final_pos = final_response.pose.position

        # Check if robot moved
        distance_moved = self.calculate_distance(initial_pos, final_pos)
        self.assertGreater(distance_moved, 0.01, "Robot did not move significantly")

    def calculate_distance(self, p1, p2):
        """Calculate 3D distance between two points"""
        return ((p1.x - p2.x)**2 + (p1.y - p2.y)**2 + (p1.z - p2.z)**2)**0.5

if __name__ == '__main__':
    import rosunit
    rosunit.unitrun('gazebo_tests', 'test_robot_simulation', TestRobotSimulation)
```

## Best Practices

1. **Physics Tuning**: Adjust parameters based on your simulation requirements
2. **Model Complexity**: Balance visual detail with performance
3. **Sensor Accuracy**: Configure sensors to match real hardware characteristics
4. **Testing**: Implement automated tests for simulation scenarios
5. **Documentation**: Document all custom plugins and configurations

Advanced Gazebo techniques enable sophisticated simulation scenarios. The next chapter will cover integration with ROS 2 and deployment strategies.