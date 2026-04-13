import { PrismaClient } from '../src/generated/prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'

const adapter = new PrismaPg(process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/iqr_asset_manager')
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log('Seeding database...')

  // Create hardware
  const sickLidar = await prisma.hardware.create({
    data: {
      name: 'SICK TiM781 激光雷达',
      brand: 'SICK',
      model: 'TiM781',
      category: 'SENSOR',
      specifications: '测量范围: 0.05-25m\n视场角: 270°\n防护等级: IP67\n扫描频率: 15Hz',
      datasheetUrl: 'https://www.sick.com/tim781',
    },
  })

  const siemensPlc = await prisma.hardware.create({
    data: {
      name: 'Siemens S7-1500 PLC',
      brand: 'Siemens',
      model: 'S7-1500',
      category: 'PLC',
      specifications: 'CPU 1515-2 PN\n工作存储器: 500KB\nPROFINET 接口 x2',
    },
  })

  const motionController = await prisma.hardware.create({
    data: {
      name: '固高 GTS-800 运动控制器',
      brand: '固高',
      model: 'GTS-800',
      category: 'CONTROLLER',
      specifications: '8轴运动控制\nEtherCAT 主站\n插补周期: 0.5ms',
    },
  })

  const servoDriver = await prisma.hardware.create({
    data: {
      name: '汇川 IS620N 伺服驱动器',
      brand: '汇川',
      model: 'IS620N',
      category: 'MOTOR_DRIVER',
      specifications: '额定功率: 750W\nEtherCAT 通信\n编码器分辨率: 23bit',
    },
  })

  const robotArm = await prisma.hardware.create({
    data: {
      name: 'IQR 六轴协作机械臂',
      brand: 'IQR',
      model: 'IQR-C6-10',
      category: 'ROBOTIC_ARM',
      specifications: '负载: 10kg\n臂展: 1300mm\n重复定位精度: ±0.05mm\n6自由度',
    },
  })

  const depthCamera = await prisma.hardware.create({
    data: {
      name: 'Intel RealSense D455 深度相机',
      brand: 'Intel',
      model: 'RealSense D455',
      category: 'SENSOR',
      specifications: '深度范围: 0.4-6m\nFOV: 87°×58°\nUSB 3.1',
    },
  })

  // Create software
  const welderControl = await prisma.software.create({
    data: {
      name: 'IQR-Welder-Control',
      description: '焊接机器人主控软件，包含路径规划、焊接参数控制',
      githubUrl: 'https://github.com/iqr-robot/welder-control',
    },
  })

  const visionSDK = await prisma.software.create({
    data: {
      name: 'IQR-Vision-SDK',
      description: '机器视觉开发套件，支持目标识别、位姿估计',
      githubUrl: 'https://github.com/iqr-robot/vision-sdk',
    },
  })

  const motionLib = await prisma.software.create({
    data: {
      name: 'IQR-Motion-Lib',
      description: '运动控制库，封装底层控制器通信协议',
      githubUrl: 'https://github.com/iqr-robot/motion-lib',
    },
  })

  // Create software versions
  const wv213 = await prisma.softwareVersion.create({
    data: { softwareId: welderControl.id, version: '2.1.3', releaseNotes: '修复焊缝跟踪抖动问题', githubTag: 'v2.1.3' },
  })
  const wv200 = await prisma.softwareVersion.create({
    data: { softwareId: welderControl.id, version: '2.0.0', releaseNotes: '重构架构，支持多焊枪', githubTag: 'v2.0.0' },
  })
  const vs130 = await prisma.softwareVersion.create({
    data: { softwareId: visionSDK.id, version: '1.3.0', releaseNotes: '新增 3D 点云处理模块', githubTag: 'v1.3.0' },
  })
  const vs120 = await prisma.softwareVersion.create({
    data: { softwareId: visionSDK.id, version: '1.2.0', releaseNotes: '优化推理速度', githubTag: 'v1.2.0' },
  })
  const ml040 = await prisma.softwareVersion.create({
    data: { softwareId: motionLib.id, version: '0.4.0', releaseNotes: '支持 EtherCAT 协议', githubTag: 'v0.4.0' },
  })

  // Link hardware to software versions
  await prisma.hardwareSoftware.createMany({
    data: [
      { hardwareId: sickLidar.id, softwareVersionId: vs130.id, compatibility: '已测试' },
      { hardwareId: depthCamera.id, softwareVersionId: vs130.id, compatibility: '已测试' },
      { hardwareId: motionController.id, softwareVersionId: ml040.id, compatibility: '已测试' },
      { hardwareId: servoDriver.id, softwareVersionId: ml040.id, compatibility: '兼容' },
    ],
  })

  // Create projects
  const project1 = await prisma.project.create({
    data: {
      projectNumber: 'IQR-2025-042',
      name: '焊接机器人 V3',
      description: '第三代自动焊接机器人系统，支持多焊枪协同作业',
      status: 'ACTIVE',
      clientName: 'XX汽车',
      engineer: '张明',
      startDate: new Date('2025-01-15'),
    },
  })

  const project2 = await prisma.project.create({
    data: {
      projectNumber: 'IQR-2024-018',
      name: '搬运机器人 V2',
      description: '仓储物流搬运机器人，集成视觉导航',
      status: 'COMPLETED',
      clientName: 'YY物流',
      engineer: '李伟',
      startDate: new Date('2024-03-01'),
      endDate: new Date('2024-11-30'),
    },
  })

  const project3 = await prisma.project.create({
    data: {
      projectNumber: 'IQR-2025-055',
      name: '喷涂机器人',
      description: '汽车零件自动喷涂系统',
      status: 'ACTIVE',
      clientName: 'ZZ涂装',
      engineer: '王芳',
      startDate: new Date('2025-02-20'),
    },
  })

  // Attach hardware to projects
  await prisma.projectHardware.createMany({
    data: [
      { projectId: project1.id, hardwareId: sickLidar.id, quantity: 2 },
      { projectId: project1.id, hardwareId: siemensPlc.id, quantity: 1 },
      { projectId: project1.id, hardwareId: robotArm.id, quantity: 2 },
      { projectId: project1.id, hardwareId: servoDriver.id, quantity: 12 },
      { projectId: project2.id, hardwareId: sickLidar.id, quantity: 1 },
      { projectId: project2.id, hardwareId: depthCamera.id, quantity: 2 },
      { projectId: project2.id, hardwareId: motionController.id, quantity: 1 },
      { projectId: project3.id, hardwareId: robotArm.id, quantity: 3 },
      { projectId: project3.id, hardwareId: siemensPlc.id, quantity: 1 },
      { projectId: project3.id, hardwareId: servoDriver.id, quantity: 18 },
    ],
  })

  // Attach software to projects
  await prisma.projectSoftware.createMany({
    data: [
      { projectId: project1.id, softwareId: welderControl.id, softwareVersionId: wv213.id },
      { projectId: project1.id, softwareId: visionSDK.id, softwareVersionId: vs130.id },
      { projectId: project1.id, softwareId: motionLib.id, softwareVersionId: ml040.id },
      { projectId: project2.id, softwareId: visionSDK.id, softwareVersionId: vs120.id },
      { projectId: project2.id, softwareId: motionLib.id, softwareVersionId: ml040.id },
      { projectId: project3.id, softwareId: welderControl.id, softwareVersionId: wv200.id },
      { projectId: project3.id, softwareId: motionLib.id, softwareVersionId: ml040.id },
    ],
  })

  // Create phase documents for project 1
  await prisma.projectPhaseDocument.createMany({
    data: [
      { projectId: project1.id, phase: 'REQUIREMENT', title: '焊接机器人V3 方案设计书', docmostUrl: 'http://iquotient.xyz:10457/s/lab/p/welder-v3-proposal', sortOrder: 0 },
      { projectId: project1.id, phase: 'REQUIREMENT', title: 'XX汽车需求分析', docmostUrl: 'http://iquotient.xyz:10457/s/lab/p/xx-auto-requirements', sortOrder: 1 },
      { projectId: project1.id, phase: 'REQUIREMENT', title: '可行性分析报告', docmostUrl: 'http://iquotient.xyz:10457/s/lab/p/welder-v3-feasibility', sortOrder: 2 },
      { projectId: project1.id, phase: 'REQUIREMENT', title: '激光雷达选型对比', docmostUrl: 'http://iquotient.xyz:10457/s/lab/p/lidar-comparison', sortOrder: 3 },
      { projectId: project1.id, phase: 'REQUIREMENT', title: 'PLC 选型报告', docmostUrl: 'http://iquotient.xyz:10457/s/lab/p/plc-selection', sortOrder: 4 },
      { projectId: project1.id, phase: 'EXECUTION', title: '焊缝跟踪算法设计', docmostUrl: 'http://iquotient.xyz:10457/s/lab/p/seam-tracking-design', sortOrder: 0 },
      { projectId: project1.id, phase: 'EXECUTION', title: '运动控制接口文档', docmostUrl: 'http://iquotient.xyz:10457/s/lab/p/motion-api-doc', sortOrder: 1 },
      { projectId: project1.id, phase: 'JOINT_TEST', title: '系统联调方案', docmostUrl: 'http://iquotient.xyz:10457/s/lab/p/integration-plan', sortOrder: 0 },
      { projectId: project1.id, phase: 'JOINT_TEST', title: '测试方案', docmostUrl: 'http://iquotient.xyz:10457/s/lab/p/test-plan-welder-v3', sortOrder: 1 },
      { projectId: project1.id, phase: 'JOINT_TEST', title: '测试报告 v2', docmostUrl: 'http://iquotient.xyz:10457/s/lab/p/test-report-v2', sortOrder: 2 },
    ],
  })

  // Create phase documents for project 2
  await prisma.projectPhaseDocument.createMany({
    data: [
      { projectId: project2.id, phase: 'REQUIREMENT', title: '搬运机器人V2 方案书', docmostUrl: 'http://iquotient.xyz:10457/s/lab/p/carrier-v2-proposal', sortOrder: 0 },
      { projectId: project2.id, phase: 'REQUIREMENT', title: '深度相机选型', docmostUrl: 'http://iquotient.xyz:10457/s/lab/p/depth-camera-select', sortOrder: 1 },
      { projectId: project2.id, phase: 'EXECUTION', title: '视觉导航算法设计', docmostUrl: 'http://iquotient.xyz:10457/s/lab/p/visual-nav-design', sortOrder: 0 },
      { projectId: project2.id, phase: 'JOINT_TEST', title: '集成测试报告', docmostUrl: 'http://iquotient.xyz:10457/s/lab/p/carrier-integration-test', sortOrder: 0 },
      { projectId: project2.id, phase: 'JOINT_TEST', title: '验收测试报告', docmostUrl: 'http://iquotient.xyz:10457/s/lab/p/carrier-acceptance-test', sortOrder: 1 },
      { projectId: project2.id, phase: 'DEPLOYMENT', title: '部署手册', docmostUrl: 'http://iquotient.xyz:10457/s/lab/p/carrier-deploy-manual', sortOrder: 0 },
    ],
  })

  // Create phase documents for project 3
  await prisma.projectPhaseDocument.createMany({
    data: [
      { projectId: project3.id, phase: 'REQUIREMENT', title: '喷涂机器人方案设计', docmostUrl: 'http://iquotient.xyz:10457/s/lab/p/spray-proposal', sortOrder: 0 },
      { projectId: project3.id, phase: 'REQUIREMENT', title: '喷枪选型报告', docmostUrl: 'http://iquotient.xyz:10457/s/lab/p/spray-gun-select', sortOrder: 1 },
      { projectId: project3.id, phase: 'EXECUTION', title: '喷涂路径规划', docmostUrl: 'http://iquotient.xyz:10457/s/lab/p/spray-path-planning', sortOrder: 0 },
    ],
  })

  console.log('Seed completed!')
  console.log(`Created: 6 hardware, 3 software, 5 versions, 3 projects, 19 documents`)
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })
