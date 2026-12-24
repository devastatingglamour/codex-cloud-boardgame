// Server-only original investigation data. Contains spoilers.
export const cases=[
  {
    "id": "rain-manuscript",
    "title": "雨夜手稿",
    "premise": "一份等待展出的旧城手稿在暴雨后的清晨不见了。博物馆请六个调查视角拼起昨夜的交接，理清它究竟去了哪儿。",
    "acts": [
      {
        "id": "rain-manuscript-act1",
        "title": "雨夜门厅",
        "intro": "展厅门口留下了湿漉漉的车印，值夜工作人员收回了一张运输箱记录。先弄清走哪一条入口、用了什么保护盒。",
        "cards": [
          {
            "id": "rain-manuscript-act1-q1-c1",
            "title": "声音记录",
            "kind": "audio",
            "privateScene": "雨点很密，值守者记下推车经过时的清亮金属回声；更远处还响着雨水落入瓦沟的闷声。",
            "observations": [
              {
                "id": "rain-manuscript-act1-q1-c1-o1",
                "text": "车轮走过的是铁面。",
                "tag": "rain-manuscript-act1-q1:入口表面",
                "value": "铁"
              }
            ]
          },
          {
            "id": "rain-manuscript-act1-q1-c2",
            "title": "车印照片",
            "kind": "photo",
            "privateScene": "两道细长车印从门槛向外延伸，全程连续，没有碰到高低断开的横向痕迹；边缘还有一张湿纸。",
            "observations": [
              {
                "id": "rain-manuscript-act1-q1-c2-o1",
                "text": "小车走的入口没有台阶，是坡道。",
                "tag": "rain-manuscript-act1-q1:入口形状",
                "value": "坡道"
              }
            ]
          },
          {
            "id": "rain-manuscript-act1-q2-c1",
            "title": "绒毯纤维",
            "kind": "object",
            "privateScene": "绒毯一角染着墨黑色涂料，旁边是普通灰白标签；只有接触箱沿的位置有染痕。",
            "observations": [
              {
                "id": "rain-manuscript-act1-q2-c1-o1",
                "text": "接触过的保护盒是黑色。",
                "tag": "rain-manuscript-act1-q2:盒色",
                "value": "黑"
              }
            ]
          },
          {
            "id": "rain-manuscript-act1-q2-c2",
            "title": "桌面压印",
            "kind": "photo",
            "privateScene": "软桌布有四个清晰的直角压痕，最外圈的圆形茶杯印并不相连。",
            "observations": [
              {
                "id": "rain-manuscript-act1-q2-c2-o1",
                "text": "保护盒是方形。",
                "tag": "rain-manuscript-act1-q2:盒形",
                "value": "方"
              }
            ]
          },
          {
            "id": "rain-manuscript-act1-q1-c3",
            "title": "雨靴观察",
            "kind": "document",
            "privateScene": "夜班员工检查回来，把鞋底附着的细小铁屑画在巡查单边缘。",
            "observations": [
              {
                "id": "rain-manuscript-act1-q1-c3-o1",
                "text": "入口铁屑也指向铁面。",
                "tag": "rain-manuscript-act1-q1:入口表面",
                "value": "铁"
              }
            ]
          },
          {
            "id": "rain-manuscript-act1-q2-c3",
            "title": "空盒收据",
            "kind": "ticket",
            "privateScene": "标注长和宽的保护盒托盘靠在收据旁；收据列着四件装具，但直角托盘对应这趟运输。",
            "observations": [
              {
                "id": "rain-manuscript-act1-q2-c3-o1",
                "text": "本次箱形有四个直角。",
                "tag": "rain-manuscript-act1-q2:盒形",
                "value": "方"
              }
            ]
          }
        ],
        "questions": [
          {
            "id": "rain-manuscript-act1-q1",
            "prompt": "手稿运出展厅走了哪条入口？",
            "options": [
              {
                "id": "rain-manuscript-act1-q1-a",
                "text": "北侧铁阶",
                "criteria": [
                  {
                    "tag": "rain-manuscript-act1-q1:入口表面",
                    "value": "铁"
                  },
                  {
                    "tag": "rain-manuscript-act1-q1:入口形状",
                    "value": "台阶"
                  }
                ]
              },
              {
                "id": "rain-manuscript-act1-q1-b",
                "text": "东侧铁坡",
                "criteria": [
                  {
                    "tag": "rain-manuscript-act1-q1:入口表面",
                    "value": "铁"
                  },
                  {
                    "tag": "rain-manuscript-act1-q1:入口形状",
                    "value": "坡道"
                  }
                ]
              },
              {
                "id": "rain-manuscript-act1-q1-c",
                "text": "南侧石阶",
                "criteria": [
                  {
                    "tag": "rain-manuscript-act1-q1:入口表面",
                    "value": "石"
                  },
                  {
                    "tag": "rain-manuscript-act1-q1:入口形状",
                    "value": "台阶"
                  }
                ]
              },
              {
                "id": "rain-manuscript-act1-q1-d",
                "text": "西侧石坡",
                "criteria": [
                  {
                    "tag": "rain-manuscript-act1-q1:入口表面",
                    "value": "石"
                  },
                  {
                    "tag": "rain-manuscript-act1-q1:入口形状",
                    "value": "坡道"
                  }
                ]
              }
            ],
            "correctOptionId": "rain-manuscript-act1-q1-b",
            "explanation": "金属回声与连续车印共同指向东侧铁坡。",
            "evidenceIds": [
              "rain-manuscript-act1-q1-c1-o1",
              "rain-manuscript-act1-q1-c2-o1",
              "rain-manuscript-act1-q1-c3-o1"
            ]
          },
          {
            "id": "rain-manuscript-act1-q2",
            "prompt": "当时使用的保护盒是哪一个？",
            "options": [
              {
                "id": "rain-manuscript-act1-q2-a",
                "text": "黑色圆盒",
                "criteria": [
                  {
                    "tag": "rain-manuscript-act1-q2:盒色",
                    "value": "黑"
                  },
                  {
                    "tag": "rain-manuscript-act1-q2:盒形",
                    "value": "圆"
                  }
                ]
              },
              {
                "id": "rain-manuscript-act1-q2-b",
                "text": "黑色方盒",
                "criteria": [
                  {
                    "tag": "rain-manuscript-act1-q2:盒色",
                    "value": "黑"
                  },
                  {
                    "tag": "rain-manuscript-act1-q2:盒形",
                    "value": "方"
                  }
                ]
              },
              {
                "id": "rain-manuscript-act1-q2-c",
                "text": "朱红圆盒",
                "criteria": [
                  {
                    "tag": "rain-manuscript-act1-q2:盒色",
                    "value": "红"
                  },
                  {
                    "tag": "rain-manuscript-act1-q2:盒形",
                    "value": "圆"
                  }
                ]
              },
              {
                "id": "rain-manuscript-act1-q2-d",
                "text": "朱红方盒",
                "criteria": [
                  {
                    "tag": "rain-manuscript-act1-q2:盒色",
                    "value": "红"
                  },
                  {
                    "tag": "rain-manuscript-act1-q2:盒形",
                    "value": "方"
                  }
                ]
              }
            ],
            "correctOptionId": "rain-manuscript-act1-q2-b",
            "explanation": "绒毯的黑色残迹与四角压痕排除了红盒和圆盒。",
            "evidenceIds": [
              "rain-manuscript-act1-q2-c1-o1",
              "rain-manuscript-act1-q2-c2-o1",
              "rain-manuscript-act1-q2-c3-o1"
            ]
          }
        ]
      },
      {
        "id": "rain-manuscript-act2",
        "title": "闭馆工作台",
        "intro": "工作室台钟停在正常换班附近，几种交接标识同时出现在修护记录中。",
        "cards": [
          {
            "id": "rain-manuscript-act2-q1-c1",
            "title": "保洁日志",
            "kind": "document",
            "privateScene": "20:25走道清扫结束；记录员说随后才看到修护员拿着交接夹过来，20:45又去餐厅。",
            "observations": [
              {
                "id": "rain-manuscript-act2-q1-c1-o1",
                "text": "交接晚于20:25。",
                "tag": "rain-manuscript-act2-q1:时段",
                "value": "25分后"
              }
            ],
            "art": {
              "rows": [
                "20:25 清扫结束",
                "随后：交接夹领用",
                "20:45 走向餐厅"
              ],
              "time": "20:25 后"
            }
          },
          {
            "id": "rain-manuscript-act2-q1-c2",
            "title": "钟面手绘",
            "kind": "photo",
            "privateScene": "模糊钟面的分针只可能指向10分或30分的整十刻度：照片有两处同类磨损。",
            "observations": [
              {
                "id": "rain-manuscript-act2-q1-c2-o1",
                "text": "交接分钟只可能是10或30分。",
                "tag": "rain-manuscript-act2-q1:分钟标记",
                "value": "10或30分"
              }
            ]
          },
          {
            "id": "rain-manuscript-act2-q2-c1",
            "title": "工作证压片",
            "kind": "object",
            "privateScene": "交接夹角残留少量暗绿铜锈，边缘压着一小段无字的标签纸。",
            "observations": [
              {
                "id": "rain-manuscript-act2-q2-c1-o1",
                "text": "接手人的证牌是铜质。",
                "tag": "rain-manuscript-act2-q2:证牌材质",
                "value": "铜"
              }
            ]
          },
          {
            "id": "rain-manuscript-act2-q2-c2",
            "title": "门把挂纤",
            "kind": "photo",
            "privateScene": "门把缝有几缕洁白短绳纤维；值班衣物没有这类织纹，只有临时证绳用此料。",
            "observations": [
              {
                "id": "rain-manuscript-act2-q2-c2-o1",
                "text": "接手人挂绳是白色。",
                "tag": "rain-manuscript-act2-q2:挂绳颜色",
                "value": "白"
              }
            ]
          },
          {
            "id": "rain-manuscript-act2-q1-c3",
            "title": "清扫签条",
            "kind": "ticket",
            "privateScene": "走道封闭条在20:25被撕下，交接纸夹的领用栏排在这次解除封闭之后。",
            "observations": [
              {
                "id": "rain-manuscript-act2-q1-c3-o1",
                "text": "交接发生在25分以后。",
                "tag": "rain-manuscript-act2-q1:时段",
                "value": "25分后"
              }
            ]
          },
          {
            "id": "rain-manuscript-act2-q2-c3",
            "title": "失物袋",
            "kind": "document",
            "privateScene": "灰色失物袋写了挂绳维修编号，修护台申请购买的是白色同规格绳子。",
            "observations": [
              {
                "id": "rain-manuscript-act2-q2-c3-o1",
                "text": "挂绳记录也指向白绳。",
                "tag": "rain-manuscript-act2-q2:挂绳颜色",
                "value": "白"
              }
            ]
          }
        ],
        "questions": [
          {
            "id": "rain-manuscript-act2-q1",
            "prompt": "本晚这份手稿的临时修护交接发生在几点？",
            "options": [
              {
                "id": "rain-manuscript-act2-q1-a",
                "text": "20:10",
                "criteria": [
                  {
                    "tag": "rain-manuscript-act2-q1:时段",
                    "value": "25分前"
                  },
                  {
                    "tag": "rain-manuscript-act2-q1:分钟标记",
                    "value": "10或30分"
                  }
                ]
              },
              {
                "id": "rain-manuscript-act2-q1-b",
                "text": "20:20",
                "criteria": [
                  {
                    "tag": "rain-manuscript-act2-q1:时段",
                    "value": "25分前"
                  },
                  {
                    "tag": "rain-manuscript-act2-q1:分钟标记",
                    "value": "20或40分"
                  }
                ]
              },
              {
                "id": "rain-manuscript-act2-q1-c",
                "text": "20:30",
                "criteria": [
                  {
                    "tag": "rain-manuscript-act2-q1:时段",
                    "value": "25分后"
                  },
                  {
                    "tag": "rain-manuscript-act2-q1:分钟标记",
                    "value": "10或30分"
                  }
                ]
              },
              {
                "id": "rain-manuscript-act2-q1-d",
                "text": "20:40",
                "criteria": [
                  {
                    "tag": "rain-manuscript-act2-q1:时段",
                    "value": "25分后"
                  },
                  {
                    "tag": "rain-manuscript-act2-q1:分钟标记",
                    "value": "20或40分"
                  }
                ]
              }
            ],
            "correctOptionId": "rain-manuscript-act2-q1-c",
            "explanation": "晚于25分且为10或30分的候选只剩20:30。",
            "evidenceIds": [
              "rain-manuscript-act2-q1-c1-o1",
              "rain-manuscript-act2-q1-c2-o1",
              "rain-manuscript-act2-q1-c3-o1"
            ]
          },
          {
            "id": "rain-manuscript-act2-q2",
            "prompt": "接手的修护员是谁？",
            "options": [
              {
                "id": "rain-manuscript-act2-q2-a",
                "text": "周砚·铜牌蓝绳",
                "criteria": [
                  {
                    "tag": "rain-manuscript-act2-q2:证牌材质",
                    "value": "铜"
                  },
                  {
                    "tag": "rain-manuscript-act2-q2:挂绳颜色",
                    "value": "蓝"
                  }
                ]
              },
              {
                "id": "rain-manuscript-act2-q2-b",
                "text": "沈桥·木牌蓝绳",
                "criteria": [
                  {
                    "tag": "rain-manuscript-act2-q2:证牌材质",
                    "value": "木"
                  },
                  {
                    "tag": "rain-manuscript-act2-q2:挂绳颜色",
                    "value": "蓝"
                  }
                ]
              },
              {
                "id": "rain-manuscript-act2-q2-c",
                "text": "陆乔·铜牌白绳",
                "criteria": [
                  {
                    "tag": "rain-manuscript-act2-q2:证牌材质",
                    "value": "铜"
                  },
                  {
                    "tag": "rain-manuscript-act2-q2:挂绳颜色",
                    "value": "白"
                  }
                ]
              },
              {
                "id": "rain-manuscript-act2-q2-d",
                "text": "黎禾·木牌白绳",
                "criteria": [
                  {
                    "tag": "rain-manuscript-act2-q2:证牌材质",
                    "value": "木"
                  },
                  {
                    "tag": "rain-manuscript-act2-q2:挂绳颜色",
                    "value": "白"
                  }
                ]
              }
            ],
            "correctOptionId": "rain-manuscript-act2-q2-c",
            "explanation": "铜牌与白绳共同匹配陆乔。",
            "evidenceIds": [
              "rain-manuscript-act2-q2-c1-o1",
              "rain-manuscript-act2-q2-c2-o1",
              "rain-manuscript-act2-q2-c3-o1"
            ]
          }
        ]
      },
      {
        "id": "rain-manuscript-act3",
        "title": "庭廊转运",
        "intro": "馆内推车曾从拐角消失，庭院两侧有温室与存货棚。",
        "cards": [
          {
            "id": "rain-manuscript-act3-q1-c1",
            "title": "车辙比例尺",
            "kind": "photo",
            "privateScene": "湿地泥痕旁放着三厘米刻度尺，轮迹不宽于尺身；旁边另有一双行人的鞋印。",
            "observations": [
              {
                "id": "rain-manuscript-act3-q1-c1-o1",
                "text": "车轮为细轮。",
                "tag": "rain-manuscript-act3-q1:车轮粗细",
                "value": "细"
              }
            ]
          },
          {
            "id": "rain-manuscript-act3-q1-c2",
            "title": "刮漆样本",
            "kind": "object",
            "privateScene": "栏杆低处新留的一点灰色搪瓷屑和隔日灰尘颜色不同；没有蓝漆。",
            "observations": [
              {
                "id": "rain-manuscript-act3-q1-c2-o1",
                "text": "车漆是灰色。",
                "tag": "rain-manuscript-act3-q1:车漆",
                "value": "灰"
              }
            ]
          },
          {
            "id": "rain-manuscript-act3-q2-c1",
            "title": "帘边叶痕",
            "kind": "photo",
            "privateScene": "帘布边挂着一小片未褪色的温湿植物叶，仓棚里只有干麻袋；帘角还留着水珠。",
            "observations": [
              {
                "id": "rain-manuscript-act3-q2-c1-o1",
                "text": "停留建筑是温室。",
                "tag": "rain-manuscript-act3-q2:建筑",
                "value": "温室"
              }
            ]
          },
          {
            "id": "rain-manuscript-act3-q2-c2",
            "title": "庭院铺砖图",
            "kind": "map",
            "privateScene": "图例显示只有西侧通道以白砖铺底，车轮上夹着同纹白砖屑。",
            "observations": [
              {
                "id": "rain-manuscript-act3-q2-c2-o1",
                "text": "停留方向在西侧。",
                "tag": "rain-manuscript-act3-q2:方向",
                "value": "西"
              }
            ],
            "art": {
              "marks": [
                {
                  "shape": "door",
                  "label": "西侧 白砖通道",
                  "x": 20,
                  "y": 48,
                  "color": "white"
                },
                {
                  "shape": "door",
                  "label": "东侧 其他铺砖",
                  "x": 78,
                  "y": 48
                }
              ]
            }
          },
          {
            "id": "rain-manuscript-act3-q1-c3",
            "title": "轮子检修表",
            "kind": "document",
            "privateScene": "维修记录对比细轮与粗轮的轮距；泥印符合细轮那一组。",
            "observations": [
              {
                "id": "rain-manuscript-act3-q1-c3-o1",
                "text": "轮距复核是细轮车。",
                "tag": "rain-manuscript-act3-q1:车轮粗细",
                "value": "细"
              }
            ]
          },
          {
            "id": "rain-manuscript-act3-q2-c3",
            "title": "湿度签",
            "kind": "document",
            "privateScene": "该晚托架接触记录显示湿度达到温室那一档，普通仓棚没有变湿。",
            "observations": [
              {
                "id": "rain-manuscript-act3-q2-c3-o1",
                "text": "记录也只符合温室。",
                "tag": "rain-manuscript-act3-q2:建筑",
                "value": "温室"
              }
            ]
          }
        ],
        "questions": [
          {
            "id": "rain-manuscript-act3-q1",
            "prompt": "转运使用的是哪辆小车？",
            "options": [
              {
                "id": "rain-manuscript-act3-q1-a",
                "text": "细轮蓝车",
                "criteria": [
                  {
                    "tag": "rain-manuscript-act3-q1:车轮粗细",
                    "value": "细"
                  },
                  {
                    "tag": "rain-manuscript-act3-q1:车漆",
                    "value": "蓝"
                  }
                ]
              },
              {
                "id": "rain-manuscript-act3-q1-b",
                "text": "粗轮蓝车",
                "criteria": [
                  {
                    "tag": "rain-manuscript-act3-q1:车轮粗细",
                    "value": "粗"
                  },
                  {
                    "tag": "rain-manuscript-act3-q1:车漆",
                    "value": "蓝"
                  }
                ]
              },
              {
                "id": "rain-manuscript-act3-q1-c",
                "text": "细轮灰车",
                "criteria": [
                  {
                    "tag": "rain-manuscript-act3-q1:车轮粗细",
                    "value": "细"
                  },
                  {
                    "tag": "rain-manuscript-act3-q1:车漆",
                    "value": "灰"
                  }
                ]
              },
              {
                "id": "rain-manuscript-act3-q1-d",
                "text": "粗轮灰车",
                "criteria": [
                  {
                    "tag": "rain-manuscript-act3-q1:车轮粗细",
                    "value": "粗"
                  },
                  {
                    "tag": "rain-manuscript-act3-q1:车漆",
                    "value": "灰"
                  }
                ]
              }
            ],
            "correctOptionId": "rain-manuscript-act3-q1-c",
            "explanation": "细轮且灰漆，只有细轮灰车满足。",
            "evidenceIds": [
              "rain-manuscript-act3-q1-c1-o1",
              "rain-manuscript-act3-q1-c2-o1",
              "rain-manuscript-act3-q1-c3-o1"
            ]
          },
          {
            "id": "rain-manuscript-act3-q2",
            "prompt": "推车在庭院哪个区短暂停留？",
            "options": [
              {
                "id": "rain-manuscript-act3-q2-a",
                "text": "东温室",
                "criteria": [
                  {
                    "tag": "rain-manuscript-act3-q2:建筑",
                    "value": "温室"
                  },
                  {
                    "tag": "rain-manuscript-act3-q2:方向",
                    "value": "东"
                  }
                ]
              },
              {
                "id": "rain-manuscript-act3-q2-b",
                "text": "西温室",
                "criteria": [
                  {
                    "tag": "rain-manuscript-act3-q2:建筑",
                    "value": "温室"
                  },
                  {
                    "tag": "rain-manuscript-act3-q2:方向",
                    "value": "西"
                  }
                ]
              },
              {
                "id": "rain-manuscript-act3-q2-c",
                "text": "东仓棚",
                "criteria": [
                  {
                    "tag": "rain-manuscript-act3-q2:建筑",
                    "value": "仓棚"
                  },
                  {
                    "tag": "rain-manuscript-act3-q2:方向",
                    "value": "东"
                  }
                ]
              },
              {
                "id": "rain-manuscript-act3-q2-d",
                "text": "西仓棚",
                "criteria": [
                  {
                    "tag": "rain-manuscript-act3-q2:建筑",
                    "value": "仓棚"
                  },
                  {
                    "tag": "rain-manuscript-act3-q2:方向",
                    "value": "西"
                  }
                ]
              }
            ],
            "correctOptionId": "rain-manuscript-act3-q2-b",
            "explanation": "温室叶片及西边特有砖屑指向西温室。",
            "evidenceIds": [
              "rain-manuscript-act3-q2-c1-o1",
              "rain-manuscript-act3-q2-c2-o1",
              "rain-manuscript-act3-q2-c3-o1"
            ]
          }
        ]
      },
      {
        "id": "rain-manuscript-act4",
        "title": "归档清晨",
        "intro": "天亮后，紧急交接单与保护柜清单终于送齐。",
        "cards": [
          {
            "id": "rain-manuscript-act4-q1-c1",
            "title": "工作日程",
            "kind": "document",
            "privateScene": "当天计划只有展架清洁和灯具检查，未写转运；另一页是临时异常交接登记。",
            "observations": [
              {
                "id": "rain-manuscript-act4-q1-c1-o1",
                "text": "这不是预约计划，是临时应急。",
                "tag": "rain-manuscript-act4-q1:计划属性",
                "value": "应急"
              }
            ],
            "art": {
              "rows": [
                "计划：展架清洁",
                "计划：灯具检查",
                "转运：未预约",
                "异常：临时登记"
              ]
            }
          },
          {
            "id": "rain-manuscript-act4-q1-c2",
            "title": "纸边检视图",
            "kind": "photo",
            "privateScene": "图中纸边有逐渐扩散的水印，干后纤维略波浪；没有沿折线焦裂现象。",
            "observations": [
              {
                "id": "rain-manuscript-act4-q1-c2-o1",
                "text": "纸面问题是湿损。",
                "tag": "rain-manuscript-act4-q1:损伤类型",
                "value": "湿"
              }
            ]
          },
          {
            "id": "rain-manuscript-act4-q2-c1",
            "title": "柜牌调拨",
            "kind": "document",
            "privateScene": "修护员领到一条木质柜牌编号片，铜牌的两格照常空置；绿色笔记说明稍后取件。",
            "observations": [
              {
                "id": "rain-manuscript-act4-q2-c1-o1",
                "text": "柜牌是木质。",
                "tag": "rain-manuscript-act4-q2:柜牌材质",
                "value": "木"
              }
            ]
          },
          {
            "id": "rain-manuscript-act4-q2-c2",
            "title": "储物架示意",
            "kind": "map",
            "privateScene": "推车托盘对准腰以下的低层取件口；上层需要继续抬升托盘。",
            "observations": [
              {
                "id": "rain-manuscript-act4-q2-c2-o1",
                "text": "手稿在下层。",
                "tag": "rain-manuscript-act4-q2:柜层",
                "value": "下"
              }
            ]
          },
          {
            "id": "rain-manuscript-act4-q1-c3",
            "title": "告警交接",
            "kind": "ticket",
            "privateScene": "值班经理临时调人处理异常，顺便在停展条上加盖应急章。",
            "observations": [
              {
                "id": "rain-manuscript-act4-q1-c3-o1",
                "text": "处理属于应急事件。",
                "tag": "rain-manuscript-act4-q1:计划属性",
                "value": "应急"
              }
            ]
          },
          {
            "id": "rain-manuscript-act4-q2-c3",
            "title": "取件脚踏",
            "kind": "object",
            "privateScene": "工作人员记下这次取件不用踏台，上层柜访问须先取折叠梯。",
            "observations": [
              {
                "id": "rain-manuscript-act4-q2-c3-o1",
                "text": "取件位置是下层。",
                "tag": "rain-manuscript-act4-q2:柜层",
                "value": "下"
              }
            ]
          }
        ],
        "questions": [
          {
            "id": "rain-manuscript-act4-q1",
            "prompt": "为什么手稿被临时移走？",
            "options": [
              {
                "id": "rain-manuscript-act4-q1-a",
                "text": "临时应急·湿损",
                "criteria": [
                  {
                    "tag": "rain-manuscript-act4-q1:计划属性",
                    "value": "应急"
                  },
                  {
                    "tag": "rain-manuscript-act4-q1:损伤类型",
                    "value": "湿"
                  }
                ]
              },
              {
                "id": "rain-manuscript-act4-q1-b",
                "text": "计划清理·湿损",
                "criteria": [
                  {
                    "tag": "rain-manuscript-act4-q1:计划属性",
                    "value": "预约"
                  },
                  {
                    "tag": "rain-manuscript-act4-q1:损伤类型",
                    "value": "湿"
                  }
                ]
              },
              {
                "id": "rain-manuscript-act4-q1-c",
                "text": "临时应急·热裂",
                "criteria": [
                  {
                    "tag": "rain-manuscript-act4-q1:计划属性",
                    "value": "应急"
                  },
                  {
                    "tag": "rain-manuscript-act4-q1:损伤类型",
                    "value": "热"
                  }
                ]
              },
              {
                "id": "rain-manuscript-act4-q1-d",
                "text": "计划清理·热裂",
                "criteria": [
                  {
                    "tag": "rain-manuscript-act4-q1:计划属性",
                    "value": "预约"
                  },
                  {
                    "tag": "rain-manuscript-act4-q1:损伤类型",
                    "value": "热"
                  }
                ]
              }
            ],
            "correctOptionId": "rain-manuscript-act4-q1-a",
            "explanation": "日程排除计划动作，水印确认湿损。",
            "evidenceIds": [
              "rain-manuscript-act4-q1-c1-o1",
              "rain-manuscript-act4-q1-c2-o1",
              "rain-manuscript-act4-q1-c3-o1"
            ]
          },
          {
            "id": "rain-manuscript-act4-q2",
            "prompt": "现在应从哪只恒湿柜找回手稿？",
            "options": [
              {
                "id": "rain-manuscript-act4-q2-a",
                "text": "铜牌下层1号",
                "criteria": [
                  {
                    "tag": "rain-manuscript-act4-q2:柜牌材质",
                    "value": "铜"
                  },
                  {
                    "tag": "rain-manuscript-act4-q2:柜层",
                    "value": "下"
                  }
                ]
              },
              {
                "id": "rain-manuscript-act4-q2-b",
                "text": "木牌下层2号",
                "criteria": [
                  {
                    "tag": "rain-manuscript-act4-q2:柜牌材质",
                    "value": "木"
                  },
                  {
                    "tag": "rain-manuscript-act4-q2:柜层",
                    "value": "下"
                  }
                ]
              },
              {
                "id": "rain-manuscript-act4-q2-c",
                "text": "铜牌上层3号",
                "criteria": [
                  {
                    "tag": "rain-manuscript-act4-q2:柜牌材质",
                    "value": "铜"
                  },
                  {
                    "tag": "rain-manuscript-act4-q2:柜层",
                    "value": "上"
                  }
                ]
              },
              {
                "id": "rain-manuscript-act4-q2-d",
                "text": "木牌上层4号",
                "criteria": [
                  {
                    "tag": "rain-manuscript-act4-q2:柜牌材质",
                    "value": "木"
                  },
                  {
                    "tag": "rain-manuscript-act4-q2:柜层",
                    "value": "上"
                  }
                ]
              }
            ],
            "correctOptionId": "rain-manuscript-act4-q2-b",
            "explanation": "木牌、下层的组合是2号柜。",
            "evidenceIds": [
              "rain-manuscript-act4-q2-c1-o1",
              "rain-manuscript-act4-q2-c2-o1",
              "rain-manuscript-act4-q2-c3-o1"
            ]
          }
        ]
      }
    ],
    "ending": "门厅、修护工作台、庭廊和保管间的记录终于拼合：手稿是由陆乔因意外湿损紧急转移，经西温室送去修护，最终安置于下层木牌柜。不是一场盗窃，而是漏记的交接。"
  },
  {
    "id": "tide-lantern",
    "title": "潮汐灯未亮",
    "premise": "风港节庆彩灯没有按预期显示青色，观众误以为坏了。跟随工坊、运货人与舞台的不同记录，找出暂时错色的真正原因。",
    "acts": [
      {
        "id": "tide-lantern-act1",
        "title": "节庆广场",
        "intro": "装具刚进广场，运输清单和路边痕迹有几处关键差别。",
        "cards": [
          {
            "id": "tide-lantern-act1-q1-c1",
            "title": "木屑包",
            "kind": "object",
            "privateScene": "小袋中有清晰松脂气味和浅色软木纹；梨木样件颜色更深，工人留下了检验照片。",
            "observations": [
              {
                "id": "tide-lantern-act1-q1-c1-o1",
                "text": "箱体木料是松木。",
                "tag": "tide-lantern-act1-q1:木料",
                "value": "松"
              }
            ]
          },
          {
            "id": "tide-lantern-act1-q1-c2",
            "title": "盖章单据",
            "kind": "ticket",
            "privateScene": "纸上的盖章边缘完整围成一圈，角落另有个压皱的三角折痕，不属于盖章。",
            "observations": [
              {
                "id": "tide-lantern-act1-q1-c2-o1",
                "text": "货箱印记是圆形。",
                "tag": "tide-lantern-act1-q1:印记",
                "value": "圆"
              }
            ],
            "art": {
              "rows": [
                "箱具收货签",
                "圆形盖章",
                "角部：纸折"
              ]
            }
          },
          {
            "id": "tide-lantern-act1-q2-c1",
            "title": "车轮纸屑",
            "kind": "object",
            "privateScene": "碎纸上有水产铺的秤标，钟楼商铺都用钟形折价纸；车轮没有沾鱼鳞。",
            "observations": [
              {
                "id": "tide-lantern-act1-q2-c1-o1",
                "text": "车经过鱼市路段。",
                "tag": "tide-lantern-act1-q2:路段",
                "value": "鱼市"
              }
            ]
          },
          {
            "id": "tide-lantern-act1-q2-c2",
            "title": "擦碰栏杆",
            "kind": "photo",
            "privateScene": "货箱角有新鲜浅木丝，石栏上的尘粒则呈粉白，箱面没有粉白尘。",
            "observations": [
              {
                "id": "tide-lantern-act1-q2-c2-o1",
                "text": "擦过的栏杆是木栏。",
                "tag": "tide-lantern-act1-q2:栏杆",
                "value": "木"
              }
            ]
          },
          {
            "id": "tide-lantern-act1-q1-c3",
            "title": "箱底拓样",
            "kind": "photo",
            "privateScene": "货箱底部浅色软木结和松脂点与木料对照表相符。",
            "observations": [
              {
                "id": "tide-lantern-act1-q1-c3-o1",
                "text": "箱底也确认为松木。",
                "tag": "tide-lantern-act1-q1:木料",
                "value": "松"
              }
            ]
          },
          {
            "id": "tide-lantern-act1-q2-c3",
            "title": "鱼市小票",
            "kind": "ticket",
            "privateScene": "广场前收货人把鱼市过街小票夹入运货册，编号与这趟相同。",
            "observations": [
              {
                "id": "tide-lantern-act1-q2-c3-o1",
                "text": "小票确认鱼市路线。",
                "tag": "tide-lantern-act1-q2:路段",
                "value": "鱼市"
              }
            ]
          }
        ],
        "questions": [
          {
            "id": "tide-lantern-act1-q1",
            "prompt": "运来的试灯部件原装在哪个箱子？",
            "options": [
              {
                "id": "tide-lantern-act1-q1-a",
                "text": "梨木三角箱",
                "criteria": [
                  {
                    "tag": "tide-lantern-act1-q1:木料",
                    "value": "梨"
                  },
                  {
                    "tag": "tide-lantern-act1-q1:印记",
                    "value": "三角"
                  }
                ]
              },
              {
                "id": "tide-lantern-act1-q1-b",
                "text": "梨木圆印箱",
                "criteria": [
                  {
                    "tag": "tide-lantern-act1-q1:木料",
                    "value": "梨"
                  },
                  {
                    "tag": "tide-lantern-act1-q1:印记",
                    "value": "圆"
                  }
                ]
              },
              {
                "id": "tide-lantern-act1-q1-c",
                "text": "松木三角箱",
                "criteria": [
                  {
                    "tag": "tide-lantern-act1-q1:木料",
                    "value": "松"
                  },
                  {
                    "tag": "tide-lantern-act1-q1:印记",
                    "value": "三角"
                  }
                ]
              },
              {
                "id": "tide-lantern-act1-q1-d",
                "text": "松木圆印箱",
                "criteria": [
                  {
                    "tag": "tide-lantern-act1-q1:木料",
                    "value": "松"
                  },
                  {
                    "tag": "tide-lantern-act1-q1:印记",
                    "value": "圆"
                  }
                ]
              }
            ],
            "correctOptionId": "tide-lantern-act1-q1-d",
            "explanation": "松木与圆章对应松木圆印箱。",
            "evidenceIds": [
              "tide-lantern-act1-q1-c1-o1",
              "tide-lantern-act1-q1-c2-o1",
              "tide-lantern-act1-q1-c3-o1"
            ]
          },
          {
            "id": "tide-lantern-act1-q2",
            "prompt": "运输人走了哪条广场外路线？",
            "options": [
              {
                "id": "tide-lantern-act1-q2-a",
                "text": "钟楼石栏道",
                "criteria": [
                  {
                    "tag": "tide-lantern-act1-q2:路段",
                    "value": "钟楼"
                  },
                  {
                    "tag": "tide-lantern-act1-q2:栏杆",
                    "value": "石"
                  }
                ]
              },
              {
                "id": "tide-lantern-act1-q2-b",
                "text": "钟楼木栏道",
                "criteria": [
                  {
                    "tag": "tide-lantern-act1-q2:路段",
                    "value": "钟楼"
                  },
                  {
                    "tag": "tide-lantern-act1-q2:栏杆",
                    "value": "木"
                  }
                ]
              },
              {
                "id": "tide-lantern-act1-q2-c",
                "text": "鱼市石栏道",
                "criteria": [
                  {
                    "tag": "tide-lantern-act1-q2:路段",
                    "value": "鱼市"
                  },
                  {
                    "tag": "tide-lantern-act1-q2:栏杆",
                    "value": "石"
                  }
                ]
              },
              {
                "id": "tide-lantern-act1-q2-d",
                "text": "鱼市木栏道",
                "criteria": [
                  {
                    "tag": "tide-lantern-act1-q2:路段",
                    "value": "鱼市"
                  },
                  {
                    "tag": "tide-lantern-act1-q2:栏杆",
                    "value": "木"
                  }
                ]
              }
            ],
            "correctOptionId": "tide-lantern-act1-q2-d",
            "explanation": "鱼市标记与木质擦痕指向鱼市木栏道。",
            "evidenceIds": [
              "tide-lantern-act1-q2-c1-o1",
              "tide-lantern-act1-q2-c2-o1",
              "tide-lantern-act1-q2-c3-o1"
            ]
          }
        ]
      },
      {
        "id": "tide-lantern-act2",
        "title": "拨盘室",
        "intro": "试灯登记和装饰罩还留在调序室里。",
        "cards": [
          {
            "id": "tide-lantern-act2-q1-c1",
            "title": "交接列序",
            "kind": "document",
            "privateScene": "18:20清点开始；清点完成后才收取本张试灯记录，随后的18:45整理不属于调试。",
            "observations": [
              {
                "id": "tide-lantern-act2-q1-c1-o1",
                "text": "试灯在18:20以后。",
                "tag": "tide-lantern-act2-q1:时段",
                "value": "20分后"
              }
            ],
            "art": {
              "rows": [
                "18:20 清点开始",
                "清点后：本次试灯",
                "18:45 整理非调试"
              ],
              "time": "18:20 后"
            }
          },
          {
            "id": "tide-lantern-act2-q1-c2",
            "title": "钟面胶片",
            "kind": "film",
            "privateScene": "旧钟只露出分针落点的两条可能标记：3或7。整点时针看不清。",
            "observations": [
              {
                "id": "tide-lantern-act2-q1-c2-o1",
                "text": "分针对应15分或35分。",
                "tag": "tide-lantern-act2-q1:指针组",
                "value": "3或7刻度"
              }
            ]
          },
          {
            "id": "tide-lantern-act2-q2-c1",
            "title": "漆刷留样",
            "kind": "object",
            "privateScene": "试灯留样刷尾上有绿颜料，隔壁红颜料刷未使用；金色封条另贴在瓶盖。",
            "observations": [
              {
                "id": "tide-lantern-act2-q2-c1-o1",
                "text": "灯罩色条为绿条。",
                "tag": "tide-lantern-act2-q2:色条",
                "value": "绿"
              }
            ]
          },
          {
            "id": "tide-lantern-act2-q2-c2",
            "title": "侧影描图",
            "kind": "photo",
            "privateScene": "投到白布上的遮挡轮廓像单个弯月；旁边两条屋梁影并不属于灯罩纹。",
            "observations": [
              {
                "id": "tide-lantern-act2-q2-c2-o1",
                "text": "罩上图纹是月纹。",
                "tag": "tide-lantern-act2-q2:纹样",
                "value": "月"
              }
            ]
          },
          {
            "id": "tide-lantern-act2-q1-c3",
            "title": "桌签序号",
            "kind": "ticket",
            "privateScene": "试灯桌签的收据时刻位于20分后档。",
            "observations": [
              {
                "id": "tide-lantern-act2-q1-c3-o1",
                "text": "试灯所在时段晚于20分。",
                "tag": "tide-lantern-act2-q1:时段",
                "value": "20分后"
              }
            ]
          },
          {
            "id": "tide-lantern-act2-q2-c3",
            "title": "装饰清单",
            "kind": "document",
            "privateScene": "试架装上弯月模，不属于双星模那批。",
            "observations": [
              {
                "id": "tide-lantern-act2-q2-c3-o1",
                "text": "装饰纹样也确认月纹。",
                "tag": "tide-lantern-act2-q2:纹样",
                "value": "月"
              }
            ]
          }
        ],
        "questions": [
          {
            "id": "tide-lantern-act2-q1",
            "prompt": "工作人员在哪个时刻进行此次试灯？",
            "options": [
              {
                "id": "tide-lantern-act2-q1-a",
                "text": "18:05",
                "criteria": [
                  {
                    "tag": "tide-lantern-act2-q1:时段",
                    "value": "20分前"
                  },
                  {
                    "tag": "tide-lantern-act2-q1:指针组",
                    "value": "1或5刻度"
                  }
                ]
              },
              {
                "id": "tide-lantern-act2-q1-b",
                "text": "18:15",
                "criteria": [
                  {
                    "tag": "tide-lantern-act2-q1:时段",
                    "value": "20分前"
                  },
                  {
                    "tag": "tide-lantern-act2-q1:指针组",
                    "value": "3或7刻度"
                  }
                ]
              },
              {
                "id": "tide-lantern-act2-q1-c",
                "text": "18:25",
                "criteria": [
                  {
                    "tag": "tide-lantern-act2-q1:时段",
                    "value": "20分后"
                  },
                  {
                    "tag": "tide-lantern-act2-q1:指针组",
                    "value": "1或5刻度"
                  }
                ]
              },
              {
                "id": "tide-lantern-act2-q1-d",
                "text": "18:35",
                "criteria": [
                  {
                    "tag": "tide-lantern-act2-q1:时段",
                    "value": "20分后"
                  },
                  {
                    "tag": "tide-lantern-act2-q1:指针组",
                    "value": "3或7刻度"
                  }
                ]
              }
            ],
            "correctOptionId": "tide-lantern-act2-q1-d",
            "explanation": "20分后且分针在3/7刻度，只有18:35。",
            "evidenceIds": [
              "tide-lantern-act2-q1-c1-o1",
              "tide-lantern-act2-q1-c2-o1",
              "tide-lantern-act2-q1-c3-o1"
            ]
          },
          {
            "id": "tide-lantern-act2-q2",
            "prompt": "试灯架上的是哪款装饰灯罩？",
            "options": [
              {
                "id": "tide-lantern-act2-q2-a",
                "text": "红条双星",
                "criteria": [
                  {
                    "tag": "tide-lantern-act2-q2:色条",
                    "value": "红"
                  },
                  {
                    "tag": "tide-lantern-act2-q2:纹样",
                    "value": "双星"
                  }
                ]
              },
              {
                "id": "tide-lantern-act2-q2-b",
                "text": "红条月纹",
                "criteria": [
                  {
                    "tag": "tide-lantern-act2-q2:色条",
                    "value": "红"
                  },
                  {
                    "tag": "tide-lantern-act2-q2:纹样",
                    "value": "月"
                  }
                ]
              },
              {
                "id": "tide-lantern-act2-q2-c",
                "text": "绿条双星",
                "criteria": [
                  {
                    "tag": "tide-lantern-act2-q2:色条",
                    "value": "绿"
                  },
                  {
                    "tag": "tide-lantern-act2-q2:纹样",
                    "value": "双星"
                  }
                ]
              },
              {
                "id": "tide-lantern-act2-q2-d",
                "text": "绿条月纹",
                "criteria": [
                  {
                    "tag": "tide-lantern-act2-q2:色条",
                    "value": "绿"
                  },
                  {
                    "tag": "tide-lantern-act2-q2:纹样",
                    "value": "月"
                  }
                ]
              }
            ],
            "correctOptionId": "tide-lantern-act2-q2-d",
            "explanation": "绿条加月纹排除其他三款。",
            "evidenceIds": [
              "tide-lantern-act2-q2-c1-o1",
              "tide-lantern-act2-q2-c2-o1",
              "tide-lantern-act2-q2-c3-o1"
            ]
          }
        ]
      },
      {
        "id": "tide-lantern-act3",
        "title": "海风工坊",
        "intro": "对照工坊的试片和换料人名册。",
        "cards": [
          {
            "id": "tide-lantern-act3-q1-c1",
            "title": "透光相片",
            "kind": "photo",
            "privateScene": "试片在白色比对板上留下暖金棕色影子；青色对照板只盖在测试本封皮。",
            "observations": [
              {
                "id": "tide-lantern-act3-q1-c1-o1",
                "text": "滤片是琥珀色。",
                "tag": "tide-lantern-act3-q1:片色",
                "value": "琥珀"
              }
            ]
          },
          {
            "id": "tide-lantern-act3-q1-c2",
            "title": "试片垫",
            "kind": "object",
            "privateScene": "布垫边有六条等长压线形成封闭轮廓，圆片垫在另一盒里。",
            "observations": [
              {
                "id": "tide-lantern-act3-q1-c2-o1",
                "text": "试片形状为六边形。",
                "tag": "tide-lantern-act3-q1:片形",
                "value": "六边"
              }
            ]
          },
          {
            "id": "tide-lantern-act3-q2-c1",
            "title": "袖口拓痕",
            "kind": "photo",
            "privateScene": "样架高度有几缕深靛蓝布线，白袖服装质料不同。",
            "observations": [
              {
                "id": "tide-lantern-act3-q2-c1-o1",
                "text": "交接人穿靛袖。",
                "tag": "tide-lantern-act3-q2:袖色",
                "value": "靛"
              }
            ]
          },
          {
            "id": "tide-lantern-act3-q2-c2",
            "title": "手写号牌残角",
            "kind": "ticket",
            "privateScene": "残角能看到纸纤维和手写工号，木质号码牌边缘不会折成纸角。",
            "observations": [
              {
                "id": "tide-lantern-act3-q2-c2-o1",
                "text": "交接人用纸号牌。",
                "tag": "tide-lantern-act3-q2:号牌",
                "value": "纸"
              }
            ]
          },
          {
            "id": "tide-lantern-act3-q1-c3",
            "title": "配片领用册",
            "kind": "document",
            "privateScene": "领用人取了一张六边模，圆模板仍扣着封条。",
            "observations": [
              {
                "id": "tide-lantern-act3-q1-c3-o1",
                "text": "试片记录也确认为六边。",
                "tag": "tide-lantern-act3-q1:片形",
                "value": "六边"
              }
            ]
          },
          {
            "id": "tide-lantern-act3-q2-c3",
            "title": "来访登记",
            "kind": "document",
            "privateScene": "工坊当班记录在靛袖栏打勾。",
            "observations": [
              {
                "id": "tide-lantern-act3-q2-c3-o1",
                "text": "交接人员归靛袖一组。",
                "tag": "tide-lantern-act3-q2:袖色",
                "value": "靛"
              }
            ]
          }
        ],
        "questions": [
          {
            "id": "tide-lantern-act3-q1",
            "prompt": "测试时装的是哪块装饰滤片？",
            "options": [
              {
                "id": "tide-lantern-act3-q1-a",
                "text": "琥珀圆片",
                "criteria": [
                  {
                    "tag": "tide-lantern-act3-q1:片色",
                    "value": "琥珀"
                  },
                  {
                    "tag": "tide-lantern-act3-q1:片形",
                    "value": "圆"
                  }
                ]
              },
              {
                "id": "tide-lantern-act3-q1-b",
                "text": "琥珀六边片",
                "criteria": [
                  {
                    "tag": "tide-lantern-act3-q1:片色",
                    "value": "琥珀"
                  },
                  {
                    "tag": "tide-lantern-act3-q1:片形",
                    "value": "六边"
                  }
                ]
              },
              {
                "id": "tide-lantern-act3-q1-c",
                "text": "青色圆片",
                "criteria": [
                  {
                    "tag": "tide-lantern-act3-q1:片色",
                    "value": "青"
                  },
                  {
                    "tag": "tide-lantern-act3-q1:片形",
                    "value": "圆"
                  }
                ]
              },
              {
                "id": "tide-lantern-act3-q1-d",
                "text": "青色六边片",
                "criteria": [
                  {
                    "tag": "tide-lantern-act3-q1:片色",
                    "value": "青"
                  },
                  {
                    "tag": "tide-lantern-act3-q1:片形",
                    "value": "六边"
                  }
                ]
              }
            ],
            "correctOptionId": "tide-lantern-act3-q1-b",
            "explanation": "琥珀色透光和六边形轮廓指向琥珀六边片。",
            "evidenceIds": [
              "tide-lantern-act3-q1-c1-o1",
              "tide-lantern-act3-q1-c2-o1",
              "tide-lantern-act3-q1-c3-o1"
            ]
          },
          {
            "id": "tide-lantern-act3-q2",
            "prompt": "负责本次样片交接的是谁？",
            "options": [
              {
                "id": "tide-lantern-act3-q2-a",
                "text": "小怜·白袖纸号",
                "criteria": [
                  {
                    "tag": "tide-lantern-act3-q2:袖色",
                    "value": "白"
                  },
                  {
                    "tag": "tide-lantern-act3-q2:号牌",
                    "value": "纸"
                  }
                ]
              },
              {
                "id": "tide-lantern-act3-q2-b",
                "text": "江洛·白袖木号",
                "criteria": [
                  {
                    "tag": "tide-lantern-act3-q2:袖色",
                    "value": "白"
                  },
                  {
                    "tag": "tide-lantern-act3-q2:号牌",
                    "value": "木"
                  }
                ]
              },
              {
                "id": "tide-lantern-act3-q2-c",
                "text": "周海·靛袖纸号",
                "criteria": [
                  {
                    "tag": "tide-lantern-act3-q2:袖色",
                    "value": "靛"
                  },
                  {
                    "tag": "tide-lantern-act3-q2:号牌",
                    "value": "纸"
                  }
                ]
              },
              {
                "id": "tide-lantern-act3-q2-d",
                "text": "许枝·靛袖木号",
                "criteria": [
                  {
                    "tag": "tide-lantern-act3-q2:袖色",
                    "value": "靛"
                  },
                  {
                    "tag": "tide-lantern-act3-q2:号牌",
                    "value": "木"
                  }
                ]
              }
            ],
            "correctOptionId": "tide-lantern-act3-q2-c",
            "explanation": "靛袖和纸号对应周海。",
            "evidenceIds": [
              "tide-lantern-act3-q2-c1-o1",
              "tide-lantern-act3-q2-c2-o1",
              "tide-lantern-act3-q2-c3-o1"
            ]
          }
        ]
      },
      {
        "id": "tide-lantern-act4",
        "title": "灯亮之前",
        "intro": "舞台调度员找到了两套节庆流程。试灯的目的和最终位置需要重新确认。",
        "cards": [
          {
            "id": "tide-lantern-act4-q1-c1",
            "title": "场地声场图",
            "kind": "map",
            "privateScene": "主台的彩排点有鼓拍定位标，河边点只有风铃定位；此灯位编号在鼓拍图上。",
            "observations": [
              {
                "id": "tide-lantern-act4-q1-c1-o1",
                "text": "灯属于主台区域。",
                "tag": "tide-lantern-act4-q1:台区",
                "value": "主台"
              }
            ],
            "art": {
              "marks": [
                {
                  "shape": "door",
                  "label": "主台 鼓拍定位·本灯号",
                  "x": 29,
                  "y": 35,
                  "color": "gold"
                },
                {
                  "shape": "door",
                  "label": "河边 风铃定位",
                  "x": 77,
                  "y": 72
                }
              ]
            }
          },
          {
            "id": "tide-lantern-act4-q1-c2",
            "title": "支架测量图",
            "kind": "photo",
            "privateScene": "灯位托架标在眼睛以上，编号牌从下往上看才完整。",
            "observations": [
              {
                "id": "tide-lantern-act4-q1-c2-o1",
                "text": "安放位是上位。",
                "tag": "tide-lantern-act4-q1:高度",
                "value": "上"
              }
            ]
          },
          {
            "id": "tide-lantern-act4-q2-c1",
            "title": "流程章",
            "kind": "document",
            "privateScene": "封面用临时试展章，另一张正式演出批次章有不同边线；记录没有正式批次章。",
            "observations": [
              {
                "id": "tide-lantern-act4-q2-c1-o1",
                "text": "这是临展试灯，不是正赛批次。",
                "tag": "tide-lantern-act4-q2:使用阶段",
                "value": "临展"
              }
            ]
          },
          {
            "id": "tide-lantern-act4-q2-c2",
            "title": "比色记录",
            "kind": "object",
            "privateScene": "样片旁还夹着未来要对照的空白目标色条，已完成格未打勾。",
            "observations": [
              {
                "id": "tide-lantern-act4-q2-c2-o1",
                "text": "配色尚待进行。",
                "tag": "tide-lantern-act4-q2:校色状态",
                "value": "待配"
              }
            ]
          },
          {
            "id": "tide-lantern-act4-q1-c3",
            "title": "装台签条",
            "kind": "ticket",
            "privateScene": "该灯与主台舞队道具编在同一号段，不属于沿河装饰。",
            "observations": [
              {
                "id": "tide-lantern-act4-q1-c3-o1",
                "text": "主台调度签也确认主台。",
                "tag": "tide-lantern-act4-q1:台区",
                "value": "主台"
              }
            ]
          },
          {
            "id": "tide-lantern-act4-q2-c3",
            "title": "工单条",
            "kind": "ticket",
            "privateScene": "工单保留一个未签收的配色确认栏；维修栏并无故障描述。",
            "observations": [
              {
                "id": "tide-lantern-act4-q2-c3-o1",
                "text": "灯还处于待配色状态。",
                "tag": "tide-lantern-act4-q2:校色状态",
                "value": "待配"
              }
            ]
          }
        ],
        "questions": [
          {
            "id": "tide-lantern-act4-q1",
            "prompt": "完成配色后，灯应安放在哪里？",
            "options": [
              {
                "id": "tide-lantern-act4-q1-a",
                "text": "主台上位",
                "criteria": [
                  {
                    "tag": "tide-lantern-act4-q1:台区",
                    "value": "主台"
                  },
                  {
                    "tag": "tide-lantern-act4-q1:高度",
                    "value": "上"
                  }
                ]
              },
              {
                "id": "tide-lantern-act4-q1-b",
                "text": "主台下位",
                "criteria": [
                  {
                    "tag": "tide-lantern-act4-q1:台区",
                    "value": "主台"
                  },
                  {
                    "tag": "tide-lantern-act4-q1:高度",
                    "value": "下"
                  }
                ]
              },
              {
                "id": "tide-lantern-act4-q1-c",
                "text": "河边上位",
                "criteria": [
                  {
                    "tag": "tide-lantern-act4-q1:台区",
                    "value": "河边"
                  },
                  {
                    "tag": "tide-lantern-act4-q1:高度",
                    "value": "上"
                  }
                ]
              },
              {
                "id": "tide-lantern-act4-q1-d",
                "text": "河边下位",
                "criteria": [
                  {
                    "tag": "tide-lantern-act4-q1:台区",
                    "value": "河边"
                  },
                  {
                    "tag": "tide-lantern-act4-q1:高度",
                    "value": "下"
                  }
                ]
              }
            ],
            "correctOptionId": "tide-lantern-act4-q1-a",
            "explanation": "鼓拍定位的主台加高托架，确定主台上位。",
            "evidenceIds": [
              "tide-lantern-act4-q1-c1-o1",
              "tide-lantern-act4-q1-c2-o1",
              "tide-lantern-act4-q1-c3-o1"
            ]
          },
          {
            "id": "tide-lantern-act4-q2",
            "prompt": "它为什么没按预期显示正式节庆颜色？",
            "options": [
              {
                "id": "tide-lantern-act4-q2-a",
                "text": "临展试灯·已校准",
                "criteria": [
                  {
                    "tag": "tide-lantern-act4-q2:使用阶段",
                    "value": "临展"
                  },
                  {
                    "tag": "tide-lantern-act4-q2:校色状态",
                    "value": "完成"
                  }
                ]
              },
              {
                "id": "tide-lantern-act4-q2-b",
                "text": "临展试灯·待配色",
                "criteria": [
                  {
                    "tag": "tide-lantern-act4-q2:使用阶段",
                    "value": "临展"
                  },
                  {
                    "tag": "tide-lantern-act4-q2:校色状态",
                    "value": "待配"
                  }
                ]
              },
              {
                "id": "tide-lantern-act4-q2-c",
                "text": "正赛用灯·已校准",
                "criteria": [
                  {
                    "tag": "tide-lantern-act4-q2:使用阶段",
                    "value": "正赛"
                  },
                  {
                    "tag": "tide-lantern-act4-q2:校色状态",
                    "value": "完成"
                  }
                ]
              },
              {
                "id": "tide-lantern-act4-q2-d",
                "text": "正赛用灯·待配色",
                "criteria": [
                  {
                    "tag": "tide-lantern-act4-q2:使用阶段",
                    "value": "正赛"
                  },
                  {
                    "tag": "tide-lantern-act4-q2:校色状态",
                    "value": "待配"
                  }
                ]
              }
            ],
            "correctOptionId": "tide-lantern-act4-q2-b",
            "explanation": "临展章和未完成色条说明是彩排阶段的待配色灯。",
            "evidenceIds": [
              "tide-lantern-act4-q2-c1-o1",
              "tide-lantern-act4-q2-c2-o1",
              "tide-lantern-act4-q2-c3-o1"
            ]
          }
        ]
      }
    ],
    "ending": "节庆灯不是损坏品：松木圆印箱从鱼市木栏一侧运来，18:35使用的绿条月纹灯罩还装着琥珀六边试片。周海正按临展流程等待配色，最终应放上主台高位。"
  },
  {
    "id": "late-premiere",
    "title": "迟到的首演",
    "premise": "剧院开幕前，一册手绘节目册的封面与节目顺序突然对不上。舞台记录、观众席、票房和交接员各有一块解释。",
    "acts": [
      {
        "id": "late-premiere-act1",
        "title": "两种节目册",
        "intro": "灯箱边有两本外观相似的册子，工作人员只记得其中一只运输盒的装饰和进入路线。",
        "cards": [
          {
            "id": "late-premiere-act1-q1-c1",
            "title": "织带边角",
            "kind": "object",
            "privateScene": "封套内夹有紫色织带纤维，绿色样片还完整留在售柜；织带标签有手写编号。",
            "observations": [
              {
                "id": "late-premiere-act1-q1-c1-o1",
                "text": "运输盒束带是紫色。",
                "tag": "late-premiere-act1-q1:盒带色",
                "value": "紫"
              }
            ]
          },
          {
            "id": "late-premiere-act1-q1-c2",
            "title": "扣印拓图",
            "kind": "photo",
            "privateScene": "细软封纸上有一个无折角圆形压印，周围折纸边不连成珠形。",
            "observations": [
              {
                "id": "late-premiere-act1-q1-c2-o1",
                "text": "珠扣是圆形。",
                "tag": "late-premiere-act1-q1:珠扣形",
                "value": "圆"
              }
            ]
          },
          {
            "id": "late-premiere-act1-q2-c1",
            "title": "进场平面图",
            "kind": "map",
            "privateScene": "箱号记在舞台后区的运输路线中；前区路线只写观众设备。",
            "observations": [
              {
                "id": "late-premiere-act1-q2-c1-o1",
                "text": "走的是后场。",
                "tag": "late-premiere-act1-q2:进场方位",
                "value": "后场"
              }
            ],
            "art": {
              "marks": [
                {
                  "shape": "door",
                  "label": "后场·此箱编号",
                  "x": 48,
                  "y": 23,
                  "color": "gold"
                },
                {
                  "shape": "door",
                  "label": "前场·观众设备",
                  "x": 48,
                  "y": 80
                }
              ]
            }
          },
          {
            "id": "late-premiere-act1-q2-c2",
            "title": "外套纤维",
            "kind": "object",
            "privateScene": "外套边挂有幕帘织物丝纹，木门附近没有此种纺织边料；一张纸签夹在口袋。",
            "observations": [
              {
                "id": "late-premiere-act1-q2-c2-o1",
                "text": "通道分隔物是布帘。",
                "tag": "late-premiere-act1-q2:分隔物",
                "value": "布帘"
              }
            ]
          },
          {
            "id": "late-premiere-act1-q1-c3",
            "title": "道具领取票",
            "kind": "ticket",
            "privateScene": "领取单上随盒出库的是圆珠扣，方扣还在较大的盒上。",
            "observations": [
              {
                "id": "late-premiere-act1-q1-c3-o1",
                "text": "领取票也指向圆珠扣。",
                "tag": "late-premiere-act1-q1:珠扣形",
                "value": "圆"
              }
            ]
          },
          {
            "id": "late-premiere-act1-q2-c3",
            "title": "后台清点单",
            "kind": "document",
            "privateScene": "清点员把此箱计入只供后场使用的转运批次。",
            "observations": [
              {
                "id": "late-premiere-act1-q2-c3-o1",
                "text": "清点单确认后场。",
                "tag": "late-premiere-act1-q2:进场方位",
                "value": "后场"
              }
            ]
          }
        ],
        "questions": [
          {
            "id": "late-premiere-act1-q1",
            "prompt": "这册节目册放在哪只运输盒？",
            "options": [
              {
                "id": "late-premiere-act1-q1-a",
                "text": "紫带方珠盒",
                "criteria": [
                  {
                    "tag": "late-premiere-act1-q1:盒带色",
                    "value": "紫"
                  },
                  {
                    "tag": "late-premiere-act1-q1:珠扣形",
                    "value": "方"
                  }
                ]
              },
              {
                "id": "late-premiere-act1-q1-b",
                "text": "紫带圆珠盒",
                "criteria": [
                  {
                    "tag": "late-premiere-act1-q1:盒带色",
                    "value": "紫"
                  },
                  {
                    "tag": "late-premiere-act1-q1:珠扣形",
                    "value": "圆"
                  }
                ]
              },
              {
                "id": "late-premiere-act1-q1-c",
                "text": "绿带方珠盒",
                "criteria": [
                  {
                    "tag": "late-premiere-act1-q1:盒带色",
                    "value": "绿"
                  },
                  {
                    "tag": "late-premiere-act1-q1:珠扣形",
                    "value": "方"
                  }
                ]
              },
              {
                "id": "late-premiere-act1-q1-d",
                "text": "绿带圆珠盒",
                "criteria": [
                  {
                    "tag": "late-premiere-act1-q1:盒带色",
                    "value": "绿"
                  },
                  {
                    "tag": "late-premiere-act1-q1:珠扣形",
                    "value": "圆"
                  }
                ]
              }
            ],
            "correctOptionId": "late-premiere-act1-q1-b",
            "explanation": "紫带和圆珠组合指向紫带圆珠盒。",
            "evidenceIds": [
              "late-premiere-act1-q1-c1-o1",
              "late-premiere-act1-q1-c2-o1",
              "late-premiere-act1-q1-c3-o1"
            ]
          },
          {
            "id": "late-premiere-act1-q2",
            "prompt": "运输盒经哪条剧院通道进入？",
            "options": [
              {
                "id": "late-premiere-act1-q2-a",
                "text": "前场木门道",
                "criteria": [
                  {
                    "tag": "late-premiere-act1-q2:进场方位",
                    "value": "前场"
                  },
                  {
                    "tag": "late-premiere-act1-q2:分隔物",
                    "value": "木门"
                  }
                ]
              },
              {
                "id": "late-premiere-act1-q2-b",
                "text": "前场布帘道",
                "criteria": [
                  {
                    "tag": "late-premiere-act1-q2:进场方位",
                    "value": "前场"
                  },
                  {
                    "tag": "late-premiere-act1-q2:分隔物",
                    "value": "布帘"
                  }
                ]
              },
              {
                "id": "late-premiere-act1-q2-c",
                "text": "后场木门道",
                "criteria": [
                  {
                    "tag": "late-premiere-act1-q2:进场方位",
                    "value": "后场"
                  },
                  {
                    "tag": "late-premiere-act1-q2:分隔物",
                    "value": "木门"
                  }
                ]
              },
              {
                "id": "late-premiere-act1-q2-d",
                "text": "后场布帘道",
                "criteria": [
                  {
                    "tag": "late-premiere-act1-q2:进场方位",
                    "value": "后场"
                  },
                  {
                    "tag": "late-premiere-act1-q2:分隔物",
                    "value": "布帘"
                  }
                ]
              }
            ],
            "correctOptionId": "late-premiere-act1-q2-d",
            "explanation": "后场路径和布帘痕迹共同确定后场布帘道。",
            "evidenceIds": [
              "late-premiere-act1-q2-c1-o1",
              "late-premiere-act1-q2-c2-o1",
              "late-premiere-act1-q2-c3-o1"
            ]
          }
        ]
      },
      {
        "id": "late-premiere-act2",
        "title": "钟与工牌",
        "intro": "节目册交付的记录经过多次整理，只剩值班时段与工牌材质可供比对。",
        "cards": [
          {
            "id": "late-premiere-act2-q1-c1",
            "title": "门禁清单",
            "kind": "document",
            "privateScene": "19:21更换记录簿，接收条贴在更换前的最后一页，没有跨页转抄。",
            "observations": [
              {
                "id": "late-premiere-act2-q1-c1-o1",
                "text": "接收在19:21前。",
                "tag": "late-premiere-act2-q1:时段",
                "value": "21分前"
              }
            ],
            "art": {
              "rows": [
                "接收条：旧簿最后一页",
                "19:21 更换簿",
                "新簿：无转抄"
              ],
              "time": "19:21前"
            }
          },
          {
            "id": "late-premiere-act2-q1-c2",
            "title": "残缺录时器",
            "kind": "film",
            "privateScene": "留下来的记录只可能对应分针4或8的五分钟刻度，原片遮住小时标。",
            "observations": [
              {
                "id": "late-premiere-act2-q1-c2-o1",
                "text": "落点对应20或40分。",
                "tag": "late-premiere-act2-q1:分针组",
                "value": "4或8刻度"
              }
            ]
          },
          {
            "id": "late-premiere-act2-q2-c1",
            "title": "铜夹细线",
            "kind": "object",
            "privateScene": "夹扣环绕一束黄色短穗；蓝穗是另组装台员用的。",
            "observations": [
              {
                "id": "late-premiere-act2-q2-c1-o1",
                "text": "接收员工牌有黄穗。",
                "tag": "late-premiere-act2-q2:牌穗颜色",
                "value": "黄"
              }
            ]
          },
          {
            "id": "late-premiere-act2-q2-c2",
            "title": "号码边角",
            "kind": "photo",
            "privateScene": "登记本内夹着可弯折的纸角，边缘印字和白纸纤维仍完整；并无木屑。",
            "observations": [
              {
                "id": "late-premiere-act2-q2-c2-o1",
                "text": "接收员工牌是纸牌。",
                "tag": "late-premiere-act2-q2:牌材",
                "value": "纸"
              }
            ]
          },
          {
            "id": "late-premiere-act2-q1-c3",
            "title": "换簿标签",
            "kind": "ticket",
            "privateScene": "更换时贴上红色条，接收条位于红条之前。",
            "observations": [
              {
                "id": "late-premiere-act2-q1-c3-o1",
                "text": "登记在21分以前。",
                "tag": "late-premiere-act2-q1:时段",
                "value": "21分前"
              }
            ]
          },
          {
            "id": "late-premiere-act2-q2-c3",
            "title": "新工牌申领",
            "kind": "document",
            "privateScene": "工作人员此前领的正是黄色穗子工牌，申请上有同一交接批号。",
            "observations": [
              {
                "id": "late-premiere-act2-q2-c3-o1",
                "text": "黄穗记录吻合。",
                "tag": "late-premiere-act2-q2:牌穗颜色",
                "value": "黄"
              }
            ]
          }
        ],
        "questions": [
          {
            "id": "late-premiere-act2-q1",
            "prompt": "哪一个时刻完成了接收登记？",
            "options": [
              {
                "id": "late-premiere-act2-q1-a",
                "text": "19:10",
                "criteria": [
                  {
                    "tag": "late-premiere-act2-q1:时段",
                    "value": "21分前"
                  },
                  {
                    "tag": "late-premiere-act2-q1:分针组",
                    "value": "2或6刻度"
                  }
                ]
              },
              {
                "id": "late-premiere-act2-q1-b",
                "text": "19:20",
                "criteria": [
                  {
                    "tag": "late-premiere-act2-q1:时段",
                    "value": "21分前"
                  },
                  {
                    "tag": "late-premiere-act2-q1:分针组",
                    "value": "4或8刻度"
                  }
                ]
              },
              {
                "id": "late-premiere-act2-q1-c",
                "text": "19:30",
                "criteria": [
                  {
                    "tag": "late-premiere-act2-q1:时段",
                    "value": "21分后"
                  },
                  {
                    "tag": "late-premiere-act2-q1:分针组",
                    "value": "2或6刻度"
                  }
                ]
              },
              {
                "id": "late-premiere-act2-q1-d",
                "text": "19:40",
                "criteria": [
                  {
                    "tag": "late-premiere-act2-q1:时段",
                    "value": "21分后"
                  },
                  {
                    "tag": "late-premiere-act2-q1:分针组",
                    "value": "4或8刻度"
                  }
                ]
              }
            ],
            "correctOptionId": "late-premiere-act2-q1-b",
            "explanation": "21分以前且20/40分，只能是19:20。",
            "evidenceIds": [
              "late-premiere-act2-q1-c1-o1",
              "late-premiere-act2-q1-c2-o1",
              "late-premiere-act2-q1-c3-o1"
            ]
          },
          {
            "id": "late-premiere-act2-q2",
            "prompt": "当班接收员是哪一位？",
            "options": [
              {
                "id": "late-premiere-act2-q2-a",
                "text": "许舟·黄穗木牌",
                "criteria": [
                  {
                    "tag": "late-premiere-act2-q2:牌穗颜色",
                    "value": "黄"
                  },
                  {
                    "tag": "late-premiere-act2-q2:牌材",
                    "value": "木"
                  }
                ]
              },
              {
                "id": "late-premiere-act2-q2-b",
                "text": "魏芷·黄穗纸牌",
                "criteria": [
                  {
                    "tag": "late-premiere-act2-q2:牌穗颜色",
                    "value": "黄"
                  },
                  {
                    "tag": "late-premiere-act2-q2:牌材",
                    "value": "纸"
                  }
                ]
              },
              {
                "id": "late-premiere-act2-q2-c",
                "text": "顾林·蓝穗木牌",
                "criteria": [
                  {
                    "tag": "late-premiere-act2-q2:牌穗颜色",
                    "value": "蓝"
                  },
                  {
                    "tag": "late-premiere-act2-q2:牌材",
                    "value": "木"
                  }
                ]
              },
              {
                "id": "late-premiere-act2-q2-d",
                "text": "林筝·蓝穗纸牌",
                "criteria": [
                  {
                    "tag": "late-premiere-act2-q2:牌穗颜色",
                    "value": "蓝"
                  },
                  {
                    "tag": "late-premiere-act2-q2:牌材",
                    "value": "纸"
                  }
                ]
              }
            ],
            "correctOptionId": "late-premiere-act2-q2-b",
            "explanation": "黄穗纸牌唯一匹配魏芷。",
            "evidenceIds": [
              "late-premiere-act2-q2-c1-o1",
              "late-premiere-act2-q2-c2-o1",
              "late-premiere-act2-q2-c3-o1"
            ]
          }
        ]
      },
      {
        "id": "late-premiere-act3",
        "title": "幕后储物架",
        "intro": "两组编号架上存着不同册次的节目册。",
        "cards": [
          {
            "id": "late-premiere-act3-q1-c1",
            "title": "库房入位表",
            "kind": "document",
            "privateScene": "记录末尾以乙组字印登记，甲组只保存备用空盒。",
            "observations": [
              {
                "id": "late-premiere-act3-q1-c1-o1",
                "text": "架序是乙架。",
                "tag": "late-premiere-act3-q1:架序",
                "value": "乙"
              }
            ]
          },
          {
            "id": "late-premiere-act3-q1-c2",
            "title": "搬运者视角",
            "kind": "photo",
            "privateScene": "搬运台接近肩膀，箱子下边投出的影子落到较低架格，箱子不在下层。",
            "observations": [
              {
                "id": "late-premiere-act3-q1-c2-o1",
                "text": "盒子在上层。",
                "tag": "late-premiere-act3-q1:层位",
                "value": "上"
              }
            ]
          },
          {
            "id": "late-premiere-act3-q2-c1",
            "title": "封面纤维照",
            "kind": "photo",
            "privateScene": "封面上绣线反光近银，另案黄金色封边仍在前台册架记录里。",
            "observations": [
              {
                "id": "late-premiere-act3-q2-c1-o1",
                "text": "册子用银线。",
                "tag": "late-premiere-act3-q2:线饰",
                "value": "银"
              }
            ]
          },
          {
            "id": "late-premiere-act3-q2-c2",
            "title": "印刷交样",
            "kind": "document",
            "privateScene": "用途栏盖着内部彩排试读章，正式派发批号另有独立栏目。",
            "observations": [
              {
                "id": "late-premiere-act3-q2-c2-o1",
                "text": "册子用途是内测。",
                "tag": "late-premiere-act3-q2:版本用途",
                "value": "内测"
              }
            ]
          },
          {
            "id": "late-premiere-act3-q1-c3",
            "title": "架边标签",
            "kind": "ticket",
            "privateScene": "装卸标签写的是乙组对应的号码牌序列。",
            "observations": [
              {
                "id": "late-premiere-act3-q1-c3-o1",
                "text": "标签同样指向乙架。",
                "tag": "late-premiere-act3-q1:架序",
                "value": "乙"
              }
            ]
          },
          {
            "id": "late-premiere-act3-q2-c3",
            "title": "装订清条",
            "kind": "ticket",
            "privateScene": "内部试读条尚未撤换，未列入正式领册清单。",
            "observations": [
              {
                "id": "late-premiere-act3-q2-c3-o1",
                "text": "这本不是正式版，是内测版。",
                "tag": "late-premiere-act3-q2:版本用途",
                "value": "内测"
              }
            ]
          }
        ],
        "questions": [
          {
            "id": "late-premiere-act3-q1",
            "prompt": "运输盒后来被移在哪格架位？",
            "options": [
              {
                "id": "late-premiere-act3-q1-a",
                "text": "甲架上层",
                "criteria": [
                  {
                    "tag": "late-premiere-act3-q1:架序",
                    "value": "甲"
                  },
                  {
                    "tag": "late-premiere-act3-q1:层位",
                    "value": "上"
                  }
                ]
              },
              {
                "id": "late-premiere-act3-q1-b",
                "text": "甲架下层",
                "criteria": [
                  {
                    "tag": "late-premiere-act3-q1:架序",
                    "value": "甲"
                  },
                  {
                    "tag": "late-premiere-act3-q1:层位",
                    "value": "下"
                  }
                ]
              },
              {
                "id": "late-premiere-act3-q1-c",
                "text": "乙架上层",
                "criteria": [
                  {
                    "tag": "late-premiere-act3-q1:架序",
                    "value": "乙"
                  },
                  {
                    "tag": "late-premiere-act3-q1:层位",
                    "value": "上"
                  }
                ]
              },
              {
                "id": "late-premiere-act3-q1-d",
                "text": "乙架下层",
                "criteria": [
                  {
                    "tag": "late-premiere-act3-q1:架序",
                    "value": "乙"
                  },
                  {
                    "tag": "late-premiere-act3-q1:层位",
                    "value": "下"
                  }
                ]
              }
            ],
            "correctOptionId": "late-premiere-act3-q1-c",
            "explanation": "乙组登记与高位搬运确认乙架上层。",
            "evidenceIds": [
              "late-premiere-act3-q1-c1-o1",
              "late-premiere-act3-q1-c2-o1",
              "late-premiere-act3-q1-c3-o1"
            ]
          },
          {
            "id": "late-premiere-act3-q2",
            "prompt": "乙架内的册子属于哪一版？",
            "options": [
              {
                "id": "late-premiere-act3-q2-a",
                "text": "银线正式版",
                "criteria": [
                  {
                    "tag": "late-premiere-act3-q2:线饰",
                    "value": "银"
                  },
                  {
                    "tag": "late-premiere-act3-q2:版本用途",
                    "value": "正式"
                  }
                ]
              },
              {
                "id": "late-premiere-act3-q2-b",
                "text": "银线内测版",
                "criteria": [
                  {
                    "tag": "late-premiere-act3-q2:线饰",
                    "value": "银"
                  },
                  {
                    "tag": "late-premiere-act3-q2:版本用途",
                    "value": "内测"
                  }
                ]
              },
              {
                "id": "late-premiere-act3-q2-c",
                "text": "金线正式版",
                "criteria": [
                  {
                    "tag": "late-premiere-act3-q2:线饰",
                    "value": "金"
                  },
                  {
                    "tag": "late-premiere-act3-q2:版本用途",
                    "value": "正式"
                  }
                ]
              },
              {
                "id": "late-premiere-act3-q2-d",
                "text": "金线内测版",
                "criteria": [
                  {
                    "tag": "late-premiere-act3-q2:线饰",
                    "value": "金"
                  },
                  {
                    "tag": "late-premiere-act3-q2:版本用途",
                    "value": "内测"
                  }
                ]
              }
            ],
            "correctOptionId": "late-premiere-act3-q2-b",
            "explanation": "银线与内部试读章组成银线内测版。",
            "evidenceIds": [
              "late-premiere-act3-q2-c1-o1",
              "late-premiere-act3-q2-c2-o1",
              "late-premiere-act3-q2-c3-o1"
            ]
          }
        ]
      },
      {
        "id": "late-premiere-act4",
        "title": "正式开幕",
        "intro": "票房拿来了最终正式版票据。还须定位正式册并找出封面为何不同。",
        "cards": [
          {
            "id": "late-premiere-act4-q1-c1",
            "title": "领用柜图",
            "kind": "map",
            "privateScene": "正式派发给观众的柜位全部登记在前台；后台列表只负责内部册。",
            "observations": [
              {
                "id": "late-premiere-act4-q1-c1-o1",
                "text": "正式版在前台。",
                "tag": "late-premiere-act4-q1:领用区",
                "value": "前台"
              }
            ],
            "art": {
              "marks": [
                {
                  "shape": "door",
                  "label": "前台·正式派发",
                  "x": 50,
                  "y": 70,
                  "color": "gold"
                },
                {
                  "shape": "door",
                  "label": "后台·内部册",
                  "x": 50,
                  "y": 25
                }
              ]
            }
          },
          {
            "id": "late-premiere-act4-q1-c2",
            "title": "存放位置照片",
            "kind": "photo",
            "privateScene": "册架从入门视角在左手边，靠近左墙黑帘而非右柜；地面绘着箭头。",
            "observations": [
              {
                "id": "late-premiere-act4-q1-c2-o1",
                "text": "领用点在左侧。",
                "tag": "late-premiere-act4-q1:左右",
                "value": "左"
              }
            ]
          },
          {
            "id": "late-premiere-act4-q2-c1",
            "title": "批号对照",
            "kind": "document",
            "privateScene": "旧册较早的内部批次编号，与正式金线册的后续批号分别存在；并非同一排版号。",
            "observations": [
              {
                "id": "late-premiere-act4-q2-c1-o1",
                "text": "封面对不上是因为两个不同版本。",
                "tag": "late-premiere-act4-q2:版本关系",
                "value": "异版"
              }
            ]
          },
          {
            "id": "late-premiere-act4-q2-c2",
            "title": "工作交接簿",
            "kind": "ticket",
            "privateScene": "彩排样册正常回收，正式节目经签收送前台；没有异常印刷作废的盖章。",
            "observations": [
              {
                "id": "late-premiere-act4-q2-c2-o1",
                "text": "这是正常交接，不是印刷异常。",
                "tag": "late-premiere-act4-q2:情况",
                "value": "正常"
              }
            ]
          },
          {
            "id": "late-premiere-act4-q1-c3",
            "title": "票房派发表",
            "kind": "document",
            "privateScene": "记录显示前台领用员已经签收整叠正式版。",
            "observations": [
              {
                "id": "late-premiere-act4-q1-c3-o1",
                "text": "派发手续在前台。",
                "tag": "late-premiere-act4-q1:领用区",
                "value": "前台"
              }
            ]
          },
          {
            "id": "late-premiere-act4-q2-c3",
            "title": "印厂回复",
            "kind": "document",
            "privateScene": "出厂确认表显示彩排和正式批次均按订稿交付。",
            "observations": [
              {
                "id": "late-premiere-act4-q2-c3-o1",
                "text": "两批册印刷没有异常，系正常流程。",
                "tag": "late-premiere-act4-q2:情况",
                "value": "正常"
              }
            ]
          }
        ],
        "questions": [
          {
            "id": "late-premiere-act4-q1",
            "prompt": "正式金线节目册现在放在哪个领用点？",
            "options": [
              {
                "id": "late-premiere-act4-q1-a",
                "text": "前台左",
                "criteria": [
                  {
                    "tag": "late-premiere-act4-q1:领用区",
                    "value": "前台"
                  },
                  {
                    "tag": "late-premiere-act4-q1:左右",
                    "value": "左"
                  }
                ]
              },
              {
                "id": "late-premiere-act4-q1-b",
                "text": "前台右",
                "criteria": [
                  {
                    "tag": "late-premiere-act4-q1:领用区",
                    "value": "前台"
                  },
                  {
                    "tag": "late-premiere-act4-q1:左右",
                    "value": "右"
                  }
                ]
              },
              {
                "id": "late-premiere-act4-q1-c",
                "text": "后台左",
                "criteria": [
                  {
                    "tag": "late-premiere-act4-q1:领用区",
                    "value": "后台"
                  },
                  {
                    "tag": "late-premiere-act4-q1:左右",
                    "value": "左"
                  }
                ]
              },
              {
                "id": "late-premiere-act4-q1-d",
                "text": "后台右",
                "criteria": [
                  {
                    "tag": "late-premiere-act4-q1:领用区",
                    "value": "后台"
                  },
                  {
                    "tag": "late-premiere-act4-q1:左右",
                    "value": "右"
                  }
                ]
              }
            ],
            "correctOptionId": "late-premiere-act4-q1-a",
            "explanation": "前台且左侧，正式版仍在前台左点。",
            "evidenceIds": [
              "late-premiere-act4-q1-c1-o1",
              "late-premiere-act4-q1-c2-o1",
              "late-premiere-act4-q1-c3-o1"
            ]
          },
          {
            "id": "late-premiere-act4-q2",
            "prompt": "封面和节目顺序为什么不一致？",
            "options": [
              {
                "id": "late-premiere-act4-q2-a",
                "text": "同一版·印刷错误",
                "criteria": [
                  {
                    "tag": "late-premiere-act4-q2:版本关系",
                    "value": "同版"
                  },
                  {
                    "tag": "late-premiere-act4-q2:情况",
                    "value": "异常"
                  }
                ]
              },
              {
                "id": "late-premiere-act4-q2-b",
                "text": "同一版·正常更新",
                "criteria": [
                  {
                    "tag": "late-premiere-act4-q2:版本关系",
                    "value": "同版"
                  },
                  {
                    "tag": "late-premiere-act4-q2:情况",
                    "value": "正常"
                  }
                ]
              },
              {
                "id": "late-premiere-act4-q2-c",
                "text": "两版本·误印作废",
                "criteria": [
                  {
                    "tag": "late-premiere-act4-q2:版本关系",
                    "value": "异版"
                  },
                  {
                    "tag": "late-premiere-act4-q2:情况",
                    "value": "异常"
                  }
                ]
              },
              {
                "id": "late-premiere-act4-q2-d",
                "text": "两版本·正常彩排交接",
                "criteria": [
                  {
                    "tag": "late-premiere-act4-q2:版本关系",
                    "value": "异版"
                  },
                  {
                    "tag": "late-premiere-act4-q2:情况",
                    "value": "正常"
                  }
                ]
              }
            ],
            "correctOptionId": "late-premiere-act4-q2-d",
            "explanation": "独立批号加正常交接登记说明试读和正式版不同，这是正常彩排交接。",
            "evidenceIds": [
              "late-premiere-act4-q2-c1-o1",
              "late-premiere-act4-q2-c2-o1",
              "late-premiere-act4-q2-c3-o1"
            ]
          }
        ]
      }
    ],
    "ending": "节目册封面的偏差来自一次正常的彩排版本交接：紫色圆珠标记的盒子走后场布帘走廊，19:20由持黄穗纸牌的魏芷接收。上层乙架保存的是内测版，正式金线版在前台左侧。两册不是同一版，演出没有延误。"
  }
];
