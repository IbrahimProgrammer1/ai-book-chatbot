// @ts-check

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

/**
 * Creating a sidebar enables you to:
 - create an ordered group of docs
 - render a sidebar for each doc of that group
 - provide next/previous navigation

 The sidebars can be generated from the filesystem, or explicitly defined here.

 Create as many sidebars as you want.

 @type {import('@docusaurus/plugin-content-docs').SidebarsConfig}
 */
const sidebars = {
  // Custom sidebar for the AI Robotics book
  tutorialSidebar: [
    {
      type: 'category',
      label: 'Getting Started',
      items: ['fundamentals/introduction'],
    },
    {
      type: 'category',
      label: 'Robotics Fundamentals',
      items: [
        'fundamentals/introduction',
        'fundamentals/mathematics',
        'fundamentals/sensors'
      ],
    },
    {
      type: 'category',
      label: 'ROS 2 (Robot Operating System)',
      items: [
        'ros2/introduction',
        'ros2/nodes-communication',
        'ros2/parameters-configuration'
      ],
    },
    {
      type: 'category',
      label: 'URDF (Unified Robot Description Format)',
      items: [
        'urdf/introduction',
        'urdf/advanced-features'
      ],
    },
    {
      type: 'category',
      label: 'Gazebo Simulation',
      items: [
        'gazebo/introduction',
        'gazebo/advanced-simulation'
      ],
    },
    {
      type: 'category',
      label: 'Isaac Sim',
      items: [
        'isaac/introduction',
        'isaac/advanced-features'
      ],
    }
  ],
};

export default sidebars;
