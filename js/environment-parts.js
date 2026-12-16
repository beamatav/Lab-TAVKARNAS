// Geometry metadata from V27 Placement.json, in local metres.
export default {
 "Digital_Thermometer": {
  "asset": "Digital_Thermometer_V1.glb",
  "display": {
   "node": "LCD_Dynamic_Surface",
   "material": "LCD_Dynamic_Surface_Material",
   "texture_px": [
    1024,
    512
   ],
   "default": "illustrative demo 25.6 C / 62% / 12:30; replace at runtime"
  },
  "buttons": [
   {
    "node": "Button_Mode_Pivot",
    "travel_m": [
     0,
     0,
     -0.0007
    ],
    "action": "toggle clock display"
   },
   {
    "node": "Button_Unit_Pivot",
    "travel_m": [
     0,
     0,
     -0.0007
    ],
    "action": "Celsius/Fahrenheit"
   },
   {
    "node": "Button_Memory_Pivot",
    "travel_m": [
     0,
     0,
     -0.0007
    ],
    "action": "toggle min/max history"
   }
  ],
  "stand": {
   "node": "Stand_Pivot",
   "axis": [
    1,
    0,
    0
   ],
   "closed_deg": 0,
   "open_deg": 32,
   "default_deg": 32
  }
 },
 "LED_Ceiling_Light": {
  "asset": "LED_Ceiling_Light_V1.glb",
  "diffuser_node": "LED_Diffuser_Dynamic"
 },
 "Wall_Light_Switch": {
  "asset": "Wall_Light_Switch_V1.glb",
  "switches": [
   {
    "id": "light_zone_1",
    "pivot": "Rocker_01_Pivot",
    "position": [
     -0.024,
     0,
     0.0132
    ],
    "axis": [
     1,
     0,
     0
    ],
    "off_degrees": -5,
    "on_degrees": 5,
    "indicator": "Rocker_01_Indicator",
    "hit_node": "Rocker_01_Body"
   },
   {
    "id": "light_zone_2",
    "pivot": "Rocker_02_Pivot",
    "position": [
     0,
     0,
     0.0132
    ],
    "axis": [
     1,
     0,
     0
    ],
    "off_degrees": -5,
    "on_degrees": 5,
    "indicator": "Rocker_02_Indicator",
    "hit_node": "Rocker_02_Body"
   },
   {
    "id": "light_zone_3",
    "pivot": "Rocker_03_Pivot",
    "position": [
     0.024,
     0,
     0.0132
    ],
    "axis": [
     1,
     0,
     0
    ],
    "off_degrees": -5,
    "on_degrees": 5,
    "indicator": "Rocker_03_Indicator",
    "hit_node": "Rocker_03_Body"
   }
  ]
 },
 "Emergency_Light": {
  "asset": "Emergency_Light_V1.glb",
  "heads": [
   {
    "side": "Left",
    "yaw_node": "Left_Yaw_Pivot",
    "yaw_axis_local": [
     0,
     1,
     0
    ],
    "tilt_node": "Left_Tilt_Pivot",
    "tilt_axis_local": [
     1,
     0,
     0
    ],
    "yaw_limit_degrees": [
     -45,
     45
    ],
    "tilt_limit_degrees": [
     -20,
     45
    ],
    "lens_node": "Left_Lens_Dynamic",
    "material": "Lens_Left_Emissive"
   },
   {
    "side": "Right",
    "yaw_node": "Right_Yaw_Pivot",
    "yaw_axis_local": [
     0,
     1,
     0
    ],
    "tilt_node": "Right_Tilt_Pivot",
    "tilt_axis_local": [
     1,
     0,
     0
    ],
    "yaw_limit_degrees": [
     -45,
     45
    ],
    "tilt_limit_degrees": [
     -20,
     45
    ],
    "lens_node": "Right_Lens_Dynamic",
    "material": "Lens_Right_Emissive"
   }
  ],
  "indicators": {
   "charge": "Charge_LED_Dynamic",
   "battery": "Battery_LED_Dynamic",
   "fault": "Fault_LED_Dynamic"
  },
  "test_button": "Button_Test"
 },
 "Exhaust_Fan": {
  "asset": "Exhaust_Fan_V1.glb",
  "rotor": {
   "pivot": "Fan_Rotor_Pivot",
   "position_m": [
    0,
    0,
    0.062
   ],
   "axis": [
    0,
    0,
    1
   ],
   "default_rpm": 0,
   "suggested_virtual_rpm": {
    "low": 360,
    "medium": 650,
    "high": 950
   },
   "child_nodes": [
    "Rotor_5_Swept_Blades",
    "Rotor_Hub",
    "Rotor_Hub_Cap"
   ]
  },
  "status_led": {
   "node": "Status_LED_Dynamic",
   "material": "LED_Off",
   "off_emissive": [
    0,
    0,
    0
   ],
   "on_emissive": [
    0.08,
    0.8,
    0.28
   ]
  }
 },
 "School_Corridor": {
  "asset": "School_Corridor_V1.glb",
  "colliders_local_xz": [
   {
    "id": "outer_parapet",
    "min": [
     -3.95,
     1.78
    ],
    "max": [
     3.95,
     2.03
    ]
   },
   {
    "id": "column_1",
    "min": [
     -3.9299999999999997,
     1.71
    ],
    "max": [
     -3.63,
     2.01
    ]
   },
   {
    "id": "column_2",
    "min": [
     -1.41,
     1.71
    ],
    "max": [
     -1.11,
     2.01
    ]
   },
   {
    "id": "column_3",
    "min": [
     1.11,
     1.71
    ],
    "max": [
     1.41,
     2.01
    ]
   },
   {
    "id": "column_4",
    "min": [
     3.63,
     1.71
    ],
    "max": [
     3.9299999999999997,
     2.01
    ]
   }
  ],
  "light_nodes": [
   {
    "id": "corridor_1",
    "diffuser": "Corridor_Light_01_Diffuser__Light_Diffuser",
    "mount_local": [
     -2.52,
     3.36,
     0.85
    ]
   },
   {
    "id": "corridor_2",
    "diffuser": "Corridor_Light_02_Diffuser__Light_Diffuser",
    "mount_local": [
     0,
     3.36,
     0.85
    ]
   },
   {
    "id": "corridor_3",
    "diffuser": "Corridor_Light_03_Diffuser__Light_Diffuser",
    "mount_local": [
     2.52,
     3.36,
     0.85
    ]
   }
  ]
 },
 "Outdoor_Environment": {
  "asset": "Outdoor_Environment_V1.glb",
  "wet_materials": [
   "Paver_Gray",
   "Paver_Warm",
   "Paver_Dark",
   "Concrete_Curb",
   "Bench_Wood"
  ],
  "wind_node_prefixes": [
   "Tree_01_Canopy",
   "Tree_02_Canopy",
   "Tree_03_Canopy",
   "Tree_04_Canopy",
   "Hedge_",
   "Grass_Tufts_"
  ]
 },
 "Window_Blinds": {
  "asset": "Window_Blinds_V1.glb",
  "slats": [
   {
    "index": 1,
    "lift_node": "Slat_01_Lift",
    "tilt_node": "Slat_01_Tilt",
    "mesh_node": "Slat_01_Aluminium",
    "lowered_y_m": -0.087,
    "raised_y_m": -0.087,
    "axis": [
     1,
     0,
     0
    ]
   },
   {
    "index": 2,
    "lift_node": "Slat_02_Lift",
    "tilt_node": "Slat_02_Tilt",
    "mesh_node": "Slat_02_Aluminium",
    "lowered_y_m": -0.137,
    "raised_y_m": -0.093,
    "axis": [
     1,
     0,
     0
    ]
   },
   {
    "index": 3,
    "lift_node": "Slat_03_Lift",
    "tilt_node": "Slat_03_Tilt",
    "mesh_node": "Slat_03_Aluminium",
    "lowered_y_m": -0.187,
    "raised_y_m": -0.09899999999999999,
    "axis": [
     1,
     0,
     0
    ]
   },
   {
    "index": 4,
    "lift_node": "Slat_04_Lift",
    "tilt_node": "Slat_04_Tilt",
    "mesh_node": "Slat_04_Aluminium",
    "lowered_y_m": -0.23700000000000002,
    "raised_y_m": -0.105,
    "axis": [
     1,
     0,
     0
    ]
   },
   {
    "index": 5,
    "lift_node": "Slat_05_Lift",
    "tilt_node": "Slat_05_Tilt",
    "mesh_node": "Slat_05_Aluminium",
    "lowered_y_m": -0.28700000000000003,
    "raised_y_m": -0.11099999999999999,
    "axis": [
     1,
     0,
     0
    ]
   },
   {
    "index": 6,
    "lift_node": "Slat_06_Lift",
    "tilt_node": "Slat_06_Tilt",
    "mesh_node": "Slat_06_Aluminium",
    "lowered_y_m": -0.33699999999999997,
    "raised_y_m": -0.11699999999999999,
    "axis": [
     1,
     0,
     0
    ]
   },
   {
    "index": 7,
    "lift_node": "Slat_07_Lift",
    "tilt_node": "Slat_07_Tilt",
    "mesh_node": "Slat_07_Aluminium",
    "lowered_y_m": -0.387,
    "raised_y_m": -0.123,
    "axis": [
     1,
     0,
     0
    ]
   },
   {
    "index": 8,
    "lift_node": "Slat_08_Lift",
    "tilt_node": "Slat_08_Tilt",
    "mesh_node": "Slat_08_Aluminium",
    "lowered_y_m": -0.43700000000000006,
    "raised_y_m": -0.129,
    "axis": [
     1,
     0,
     0
    ]
   },
   {
    "index": 9,
    "lift_node": "Slat_09_Lift",
    "tilt_node": "Slat_09_Tilt",
    "mesh_node": "Slat_09_Aluminium",
    "lowered_y_m": -0.487,
    "raised_y_m": -0.135,
    "axis": [
     1,
     0,
     0
    ]
   },
   {
    "index": 10,
    "lift_node": "Slat_10_Lift",
    "tilt_node": "Slat_10_Tilt",
    "mesh_node": "Slat_10_Aluminium",
    "lowered_y_m": -0.537,
    "raised_y_m": -0.141,
    "axis": [
     1,
     0,
     0
    ]
   },
   {
    "index": 11,
    "lift_node": "Slat_11_Lift",
    "tilt_node": "Slat_11_Tilt",
    "mesh_node": "Slat_11_Aluminium",
    "lowered_y_m": -0.587,
    "raised_y_m": -0.147,
    "axis": [
     1,
     0,
     0
    ]
   },
   {
    "index": 12,
    "lift_node": "Slat_12_Lift",
    "tilt_node": "Slat_12_Tilt",
    "mesh_node": "Slat_12_Aluminium",
    "lowered_y_m": -0.637,
    "raised_y_m": -0.153,
    "axis": [
     1,
     0,
     0
    ]
   },
   {
    "index": 13,
    "lift_node": "Slat_13_Lift",
    "tilt_node": "Slat_13_Tilt",
    "mesh_node": "Slat_13_Aluminium",
    "lowered_y_m": -0.687,
    "raised_y_m": -0.159,
    "axis": [
     1,
     0,
     0
    ]
   },
   {
    "index": 14,
    "lift_node": "Slat_14_Lift",
    "tilt_node": "Slat_14_Tilt",
    "mesh_node": "Slat_14_Aluminium",
    "lowered_y_m": -0.737,
    "raised_y_m": -0.16499999999999998,
    "axis": [
     1,
     0,
     0
    ]
   },
   {
    "index": 15,
    "lift_node": "Slat_15_Lift",
    "tilt_node": "Slat_15_Tilt",
    "mesh_node": "Slat_15_Aluminium",
    "lowered_y_m": -0.787,
    "raised_y_m": -0.17099999999999999,
    "axis": [
     1,
     0,
     0
    ]
   },
   {
    "index": 16,
    "lift_node": "Slat_16_Lift",
    "tilt_node": "Slat_16_Tilt",
    "mesh_node": "Slat_16_Aluminium",
    "lowered_y_m": -0.837,
    "raised_y_m": -0.177,
    "axis": [
     1,
     0,
     0
    ]
   },
   {
    "index": 17,
    "lift_node": "Slat_17_Lift",
    "tilt_node": "Slat_17_Tilt",
    "mesh_node": "Slat_17_Aluminium",
    "lowered_y_m": -0.887,
    "raised_y_m": -0.183,
    "axis": [
     1,
     0,
     0
    ]
   },
   {
    "index": 18,
    "lift_node": "Slat_18_Lift",
    "tilt_node": "Slat_18_Tilt",
    "mesh_node": "Slat_18_Aluminium",
    "lowered_y_m": -0.937,
    "raised_y_m": -0.189,
    "axis": [
     1,
     0,
     0
    ]
   },
   {
    "index": 19,
    "lift_node": "Slat_19_Lift",
    "tilt_node": "Slat_19_Tilt",
    "mesh_node": "Slat_19_Aluminium",
    "lowered_y_m": -0.987,
    "raised_y_m": -0.195,
    "axis": [
     1,
     0,
     0
    ]
   },
   {
    "index": 20,
    "lift_node": "Slat_20_Lift",
    "tilt_node": "Slat_20_Tilt",
    "mesh_node": "Slat_20_Aluminium",
    "lowered_y_m": -1.0370000000000001,
    "raised_y_m": -0.201,
    "axis": [
     1,
     0,
     0
    ]
   },
   {
    "index": 21,
    "lift_node": "Slat_21_Lift",
    "tilt_node": "Slat_21_Tilt",
    "mesh_node": "Slat_21_Aluminium",
    "lowered_y_m": -1.087,
    "raised_y_m": -0.207,
    "axis": [
     1,
     0,
     0
    ]
   },
   {
    "index": 22,
    "lift_node": "Slat_22_Lift",
    "tilt_node": "Slat_22_Tilt",
    "mesh_node": "Slat_22_Aluminium",
    "lowered_y_m": -1.137,
    "raised_y_m": -0.213,
    "axis": [
     1,
     0,
     0
    ]
   },
   {
    "index": 23,
    "lift_node": "Slat_23_Lift",
    "tilt_node": "Slat_23_Tilt",
    "mesh_node": "Slat_23_Aluminium",
    "lowered_y_m": -1.187,
    "raised_y_m": -0.219,
    "axis": [
     1,
     0,
     0
    ]
   },
   {
    "index": 24,
    "lift_node": "Slat_24_Lift",
    "tilt_node": "Slat_24_Tilt",
    "mesh_node": "Slat_24_Aluminium",
    "lowered_y_m": -1.237,
    "raised_y_m": -0.225,
    "axis": [
     1,
     0,
     0
    ]
   },
   {
    "index": 25,
    "lift_node": "Slat_25_Lift",
    "tilt_node": "Slat_25_Tilt",
    "mesh_node": "Slat_25_Aluminium",
    "lowered_y_m": -1.2870000000000001,
    "raised_y_m": -0.231,
    "axis": [
     1,
     0,
     0
    ]
   },
   {
    "index": 26,
    "lift_node": "Slat_26_Lift",
    "tilt_node": "Slat_26_Tilt",
    "mesh_node": "Slat_26_Aluminium",
    "lowered_y_m": -1.337,
    "raised_y_m": -0.237,
    "axis": [
     1,
     0,
     0
    ]
   },
   {
    "index": 27,
    "lift_node": "Slat_27_Lift",
    "tilt_node": "Slat_27_Tilt",
    "mesh_node": "Slat_27_Aluminium",
    "lowered_y_m": -1.387,
    "raised_y_m": -0.243,
    "axis": [
     1,
     0,
     0
    ]
   },
   {
    "index": 28,
    "lift_node": "Slat_28_Lift",
    "tilt_node": "Slat_28_Tilt",
    "mesh_node": "Slat_28_Aluminium",
    "lowered_y_m": -1.437,
    "raised_y_m": -0.249,
    "axis": [
     1,
     0,
     0
    ]
   },
   {
    "index": 29,
    "lift_node": "Slat_29_Lift",
    "tilt_node": "Slat_29_Tilt",
    "mesh_node": "Slat_29_Aluminium",
    "lowered_y_m": -1.487,
    "raised_y_m": -0.255,
    "axis": [
     1,
     0,
     0
    ]
   },
   {
    "index": 30,
    "lift_node": "Slat_30_Lift",
    "tilt_node": "Slat_30_Tilt",
    "mesh_node": "Slat_30_Aluminium",
    "lowered_y_m": -1.5370000000000001,
    "raised_y_m": -0.261,
    "axis": [
     1,
     0,
     0
    ]
   },
   {
    "index": 31,
    "lift_node": "Slat_31_Lift",
    "tilt_node": "Slat_31_Tilt",
    "mesh_node": "Slat_31_Aluminium",
    "lowered_y_m": -1.587,
    "raised_y_m": -0.267,
    "axis": [
     1,
     0,
     0
    ]
   }
  ],
  "lift": {
   "bottom_rail_node": "Bottom_Rail_Lift",
   "lowered_y_m": -1.635,
   "raised_y_m": -0.29400000000000004,
   "cord_nodes": [
    "Ladder_01_Rear_Stretch",
    "Ladder_01_Front_Stretch",
    "Ladder_02_Rear_Stretch",
    "Ladder_02_Front_Stretch"
   ],
   "cord_top_y_m": -0.058,
   "cord_original_length_m": 1.577,
   "note": "Interpolate lift-node local Y individually; set tilt to 0 before raising. Scale cord local Y by current drop/original drop. Bottom rail follows last slat; cosmetic wand/pull cords stay in place."
  },
  "controls": {
   "tilt": "Tilt_Wand_Pivot",
   "raise_lower": "Lift_Cord_Pivot"
  }
 }
};
