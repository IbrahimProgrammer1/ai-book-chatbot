# Quickstart Guide: Physical AI & Humanoid Robotics Book

**Feature**: Physical AI & Humanoid Robotics Book
**Date**: 2025-12-10
**Branch**: 001-physical-ai-book
**Input**: Feature specification from `/specs/001-physical-ai-book/spec.md`

## Overview

This quickstart guide provides the essential steps to begin working with the Physical AI & Humanoid Robotics book content. It covers environment setup, basic navigation, and how to run the first examples.

## Prerequisites

Before starting with the book content, ensure you have the following:

### System Requirements
- **Operating System**: Ubuntu 22.04 LTS (recommended), Windows 10/11 with WSL2, or macOS with appropriate virtualization
- **RAM**: Minimum 8GB (16GB recommended for Isaac Sim)
- **Storage**: 10GB free space for ROS 2, Gazebo, and Isaac Sim
- **Processor**: Multi-core processor (Intel i5 or equivalent minimum)
- **Graphics**: For Isaac Sim: NVIDIA GPU with CUDA support (RTX series recommended)

### Software Requirements
- **ROS 2**: Humble Hawksbill (LTS version)
- **Gazebo**: Harmonic version
- **Python**: 3.8 or higher
- **Node.js**: 16.x or higher (for Docusaurus)
- **Git**: Version control system
- **NVIDIA Isaac Sim**: For photorealistic simulation (optional for advanced modules)

## Environment Setup

### 1. Install ROS 2 Humble Hawksbill

**On Ubuntu 22.04:**
```bash
# Set locale
sudo locale-gen en_US.UTF-8
export LANG=en_US.UTF-8

# Add ROS 2 repository
sudo apt update && sudo apt install -y curl gnupg lsb-release
curl -sSL https://raw.githubusercontent.com/ros/rosdistro/master/ros.key | sudo gpg --dearmor -o /usr/share/keyrings/ros-archive-keyring.gpg
echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/ros-archive-keyring.gpg] http://packages.ros.org/ros2/ubuntu $(source /etc/os-release && echo $UBUNTU_CODENAME) main" | sudo tee /etc/apt/sources.list.d/ros2.list > /dev/null

# Install ROS 2 packages
sudo apt update
sudo apt install -y ros-humble-desktop ros-humble-ros-base
sudo apt install -y python3-colcon-common-extensions python3-rosdep python3-vcstool
sudo rosdep init
rosdep update

# Source ROS 2 environment
echo "source /opt/ros/humble/setup.bash" >> ~/.bashrc
source ~/.bashrc
```

### 2. Install Gazebo Harmonic

```bash
# Add Gazebo repository
sudo apt install wget lsb-release gnupg
sudo wget https://packages.osrfoundation.org/gazebo.gpg -O /usr/share/keyrings/pkgs-gazebo-archive-keyring.gpg
echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/pkgs-gazebo-archive-keyring.gpg] http://packages.osrfoundation.org/gazebo/ubuntu-stable $(lsb_release -cs) main" | sudo tee /etc/apt/sources.list.d/gazebo-stable.list > /dev/null

# Update and install Gazebo
sudo apt update
sudo apt install gz-harmonic
```

### 3. Set Up Docusaurus for Book Content

```bash
# Install Node.js (if not already installed)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Navigate to the Book directory
cd Book
npm install
```

## Running Your First Example

### 1. Start with Introduction Module

Navigate to the book content:

```bash
cd Book/docs/intro/
```

The introduction module covers Physical AI fundamentals. Start with the main index file:

```bash
# View the content in your browser using Docusaurus
cd ../..  # Go back to the Book directory
npm run start
```

### 2. Run Your First ROS 2 Node

In the module1-ros2 directory, you'll find example Python nodes. Try the basic publisher/subscriber example:

```bash
# Source ROS 2 environment
source /opt/ros/humble/setup.bash

# Create a workspace
mkdir -p ~/ros2_ws/src
cd ~/ros2_ws

# Build the workspace (even if empty for now)
colcon build

# Source the workspace
source install/setup.bash

# Now you can run ROS 2 commands
ros2 run demo_nodes_cpp talker
```

### 3. Load Your First URDF Model

In the module1-ros2/urdf-humanoids section, you'll find example humanoid models. Test loading one:

```bash
# Source ROS 2 environment
source /opt/ros/humble/setup.bash

# Validate a URDF file
check_urdf path/to/your/humanoid_model.urdf

# Visualize with RViz
ros2 run rviz2 rviz2
```

## Book Navigation Structure

The book content is organized as follows:

```
Book/docs/
├── intro/                    # Physical AI fundamentals
├── module1-ros2/            # ROS 2 basics and humanoid control
├── module2-gazebo-unity/    # Simulation environments
├── module3-isaac/           # NVIDIA Isaac Sim
├── module4-vla/             # Vision-Language-Action pipelines
└── capstone-humanoid/       # Capstone project
```

Each module contains:
- Conceptual content explaining the theory
- Step-by-step tutorials
- Example code with execution instructions
- Exercises to reinforce learning

## Validation Commands

Use these commands to validate your setup and content:

### Docusaurus Validation
```bash
# Check if the site builds correctly
npm run build

# Run in development mode with live reload
npm run start
```

### ROS 2 Code Validation
```bash
# Check Python code syntax
python3 -m py_compile your_script.py

# Run ROS 2 linters
find . -name "*.py" -exec python3 -m py_compile {} \;
```

### URDF Validation
```bash
# Validate URDF syntax
check_urdf your_model.urdf

# Parse URDF with xacro if needed
ros2 run xacro xacro your_model.xacro > output.urdf
check_urdf output.urdf
```

## Troubleshooting

### Common Issues

1. **ROS 2 Commands Not Found**
   - Ensure you've sourced the ROS 2 environment: `source /opt/ros/humble/setup.bash`

2. **Docusaurus Won't Start**
   - Check Node.js version: `node --version` (should be 16+)
   - Run `npm install` in the Book directory

3. **URDF Files Won't Load**
   - Verify file paths are correct
   - Check for syntax errors in XML
   - Ensure all referenced mesh files exist

### Getting Help

- Check the Troubleshooting sections in each module
- Refer to the official ROS 2 documentation
- Use the exercises to validate your understanding step by step

## Next Steps

1. Complete the Introduction module to understand Physical AI fundamentals
2. Move to Module 1 to set up ROS 2 and run your first nodes
3. Progress through modules in sequence for the best learning experience
4. Complete exercises in each module to reinforce concepts
5. Work on the capstone project to integrate all learned concepts