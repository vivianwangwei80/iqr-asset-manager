--
-- PostgreSQL database dump
--

\restrict RevYjB9n40NEtLtZWNbGOfeU7IFbfjxilx6wvwoFtqZjxViLBBVSXeKIqziPliQ

-- Dumped from database version 16.13
-- Dumped by pg_dump version 16.13

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: postgres
--

-- *not* creating schema, since initdb creates it


ALTER SCHEMA public OWNER TO postgres;

--
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: postgres
--

COMMENT ON SCHEMA public IS '';


--
-- Name: DocumentType; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."DocumentType" AS ENUM (
    'LINK',
    'DOCUMENT',
    'PPT',
    'VIDEO',
    'OTHER'
);


ALTER TYPE public."DocumentType" OWNER TO postgres;

--
-- Name: Phase; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."Phase" AS ENUM (
    'REQUIREMENT',
    'EXECUTION',
    'JOINT_TEST',
    'DEPLOYMENT',
    'SUMMARY'
);


ALTER TYPE public."Phase" OWNER TO postgres;

--
-- Name: ProjectStatus; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."ProjectStatus" AS ENUM (
    'ACTIVE',
    'COMPLETED',
    'ARCHIVED',
    'ON_HOLD'
);


ALTER TYPE public."ProjectStatus" OWNER TO postgres;

--
-- Name: RiskLevel; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."RiskLevel" AS ENUM (
    'NORMAL',
    'WARNING',
    'CRITICAL'
);


ALTER TYPE public."RiskLevel" OWNER TO postgres;

--
-- Name: TaskPriority; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."TaskPriority" AS ENUM (
    'URGENT',
    'HIGH',
    'MEDIUM',
    'LOW'
);


ALTER TYPE public."TaskPriority" OWNER TO postgres;

--
-- Name: UserRole; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."UserRole" AS ENUM (
    'ADMIN',
    'EDITOR',
    'VIEWER'
);


ALTER TYPE public."UserRole" OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: hardware; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.hardware (
    id text NOT NULL,
    name text NOT NULL,
    brand text NOT NULL,
    model text NOT NULL,
    category text NOT NULL,
    specifications text,
    datasheet_url text,
    manual_url text,
    image_url text,
    notes text,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.hardware OWNER TO postgres;

--
-- Name: hardware_categories; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.hardware_categories (
    id text NOT NULL,
    name text NOT NULL,
    color text DEFAULT '#1677ff'::text NOT NULL,
    sort_order integer DEFAULT 0 NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.hardware_categories OWNER TO postgres;

--
-- Name: hardware_documents; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.hardware_documents (
    id text NOT NULL,
    hardware_id text NOT NULL,
    title text NOT NULL,
    file_url text,
    file_name text,
    file_size integer,
    external_url text,
    uploaded_by text NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.hardware_documents OWNER TO postgres;

--
-- Name: hardware_drivers; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.hardware_drivers (
    id text NOT NULL,
    hardware_id text NOT NULL,
    name text NOT NULL,
    description text,
    github_url text,
    file_url text,
    file_name text,
    file_size integer,
    version text,
    uploaded_by text NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.hardware_drivers OWNER TO postgres;

--
-- Name: hardware_software; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.hardware_software (
    id text NOT NULL,
    hardware_id text NOT NULL,
    software_version_id text NOT NULL,
    compatibility text,
    notes text,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.hardware_software OWNER TO postgres;

--
-- Name: personal_weekly_reports; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.personal_weekly_reports (
    id text NOT NULL,
    week_start timestamp(3) without time zone NOT NULL,
    week_end timestamp(3) without time zone NOT NULL,
    engineer_name text NOT NULL,
    last_week_review text NOT NULL,
    this_week_plan text NOT NULL,
    notes text,
    generated_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.personal_weekly_reports OWNER TO postgres;

--
-- Name: project_hardware; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.project_hardware (
    id text NOT NULL,
    project_id text NOT NULL,
    hardware_id text NOT NULL,
    quantity integer DEFAULT 1 NOT NULL,
    notes text,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    purchase_date timestamp(3) without time zone
);


ALTER TABLE public.project_hardware OWNER TO postgres;

--
-- Name: project_phase_documents; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.project_phase_documents (
    id text NOT NULL,
    project_id text NOT NULL,
    phase public."Phase" NOT NULL,
    title text NOT NULL,
    docmost_url text,
    external_url text,
    description text,
    sort_order integer DEFAULT 0 NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL,
    doc_type public."DocumentType" DEFAULT 'LINK'::public."DocumentType" NOT NULL,
    file_name text,
    file_size integer,
    file_url text
);


ALTER TABLE public.project_phase_documents OWNER TO postgres;

--
-- Name: project_software; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.project_software (
    id text NOT NULL,
    project_id text NOT NULL,
    software_id text NOT NULL,
    software_version_id text,
    notes text,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.project_software OWNER TO postgres;

--
-- Name: projects; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.projects (
    id text NOT NULL,
    project_number text NOT NULL,
    name text NOT NULL,
    description text,
    status public."ProjectStatus" DEFAULT 'ACTIVE'::public."ProjectStatus" NOT NULL,
    client_name text,
    engineer text,
    start_date timestamp(3) without time zone,
    end_date timestamp(3) without time zone,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL,
    current_phase public."Phase",
    sort_order integer DEFAULT 0 NOT NULL
);


ALTER TABLE public.projects OWNER TO postgres;

--
-- Name: software; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.software (
    id text NOT NULL,
    name text NOT NULL,
    description text,
    github_url text,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL,
    category text DEFAULT '项目软件'::text NOT NULL
);


ALTER TABLE public.software OWNER TO postgres;

--
-- Name: software_categories; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.software_categories (
    id text NOT NULL,
    name text NOT NULL,
    color text DEFAULT '#1677ff'::text NOT NULL,
    sort_order integer DEFAULT 0 NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.software_categories OWNER TO postgres;

--
-- Name: software_documents; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.software_documents (
    id text NOT NULL,
    software_id text NOT NULL,
    title text NOT NULL,
    file_url text,
    file_name text,
    file_size integer,
    external_url text,
    uploaded_by text NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.software_documents OWNER TO postgres;

--
-- Name: software_versions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.software_versions (
    id text NOT NULL,
    software_id text NOT NULL,
    version text NOT NULL,
    release_date timestamp(3) without time zone,
    release_notes text,
    github_tag text,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    changelog text,
    updated_by text
);


ALTER TABLE public.software_versions OWNER TO postgres;

--
-- Name: task_attachments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.task_attachments (
    id text NOT NULL,
    task_id text NOT NULL,
    document_id text,
    file_url text NOT NULL,
    file_name text NOT NULL,
    file_size integer,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.task_attachments OWNER TO postgres;

--
-- Name: task_dependencies; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.task_dependencies (
    id text NOT NULL,
    predecessor_id text NOT NULL,
    successor_id text NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.task_dependencies OWNER TO postgres;

--
-- Name: task_stages; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.task_stages (
    id text NOT NULL,
    name text NOT NULL,
    color text DEFAULT '#1677ff'::text NOT NULL,
    sort_order integer DEFAULT 0 NOT NULL,
    is_final boolean DEFAULT false NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.task_stages OWNER TO postgres;

--
-- Name: tasks; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tasks (
    id text NOT NULL,
    project_id text NOT NULL,
    parent_id text,
    title text NOT NULL,
    description text,
    priority public."TaskPriority" DEFAULT 'MEDIUM'::public."TaskPriority" NOT NULL,
    assignee text,
    progress integer DEFAULT 0 NOT NULL,
    start_date timestamp(3) without time zone,
    end_date timestamp(3) without time zone,
    sort_order integer DEFAULT 0 NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL,
    stage_id text NOT NULL
);


ALTER TABLE public.tasks OWNER TO postgres;

--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id text NOT NULL,
    email text NOT NULL,
    name text NOT NULL,
    password text NOT NULL,
    role public."UserRole" DEFAULT 'EDITOR'::public."UserRole" NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.users OWNER TO postgres;

--
-- Name: weekly_report_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.weekly_report_items (
    id text NOT NULL,
    report_id text NOT NULL,
    project_id text,
    current_work text NOT NULL,
    next_week_plan text NOT NULL,
    risk_level public."RiskLevel" DEFAULT 'NORMAL'::public."RiskLevel" NOT NULL,
    risk_notes text,
    stats_json text,
    project_name text
);


ALTER TABLE public.weekly_report_items OWNER TO postgres;

--
-- Name: weekly_reports; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.weekly_reports (
    id text NOT NULL,
    week_start timestamp(3) without time zone NOT NULL,
    week_end timestamp(3) without time zone NOT NULL,
    notes text,
    generated_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.weekly_reports OWNER TO postgres;

--
-- Data for Name: hardware; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.hardware (id, name, brand, model, category, specifications, datasheet_url, manual_url, image_url, notes, created_at, updated_at) FROM stdin;
cmngv10ef0004agbopsdv4hjv	IQR 六轴协作机械臂	IQR	IQR-C6-10	ROBOTIC_ARM	负载: 10kg\n臂展: 1300mm\n重复定位精度: ±0.05mm\n6自由度	\N	\N	\N	\N	2026-04-02 02:32:57.927	2026-04-02 02:32:57.927
impmnogaop60oyad2	UR UR7e 协作机械臂	UR	UR7e	机械臂	\N	\N	\N	\N	\N	2026-04-07 10:02:44.485	2026-04-07 10:02:44.485
impmnogaopa2uh4m0	松灵 Piper 机械臂	松灵	Piper	机械臂	\N	\N	\N	\N	\N	2026-04-07 10:02:44.489	2026-04-07 10:02:44.489
impmnogaopbs3gp94	松灵 Limo 开发套件	松灵	Limo	底盘	\N	\N	\N	\N	\N	2026-04-07 10:02:44.491	2026-04-07 10:02:44.491
impmnogaopcac6jjr	松灵 Tracer2.0	松灵	Tracer2.0	底盘	\N	\N	\N	\N	\N	2026-04-07 10:02:44.492	2026-04-07 10:02:44.492
impmnogaopdqlxvou	松灵 Bunker Pro2.0 履带式	松灵	Bunker Pro2.0	底盘	\N	\N	\N	\N	\N	2026-04-07 10:02:44.493	2026-04-07 10:02:44.493
impmnogaopefmtx87	松灵 Dabai 深度相机	松灵	Dabai相机	深度相机	\N	\N	\N	\N	\N	2026-04-07 10:02:44.494	2026-04-07 10:02:44.494
impmnogaopf1n53ma	库卡 LBR iiwa14R820	库卡	LBR iiwa14R820	机械臂	\N	\N	\N	\N	\N	2026-04-07 10:02:44.494	2026-04-07 10:02:44.494
impmnogaopgmv228o	大寰 AG-105-145 二指夹爪	大寰	AG-105-145	夹爪	\N	\N	\N	\N	\N	2026-04-07 10:02:44.495	2026-04-07 10:02:44.495
impmnogaophm1qcnu	速腾 Helios-32 激光雷达	速腾	Helios-32	雷达	\N	\N	\N	\N	\N	2026-04-07 10:02:44.496	2026-04-07 10:02:44.496
impmnogaophl2ltly	思岚 A2M12 激光雷达	思岚	A2M12	雷达	\N	\N	\N	\N	\N	2026-04-07 10:02:44.497	2026-04-07 10:02:44.497
impmnogaopjoqk5oq	慧灵 Z-Arm 6132 机械臂	慧灵	Z-Arm 6132	机械臂	\N	\N	\N	\N	\N	2026-04-07 10:02:44.499	2026-04-07 10:02:44.499
impmnogaopkrgd140	DAS Gripper 夹爪	DAS	DAS Gripper	夹爪	\N	\N	\N	\N	\N	2026-04-07 10:02:44.499	2026-04-07 10:02:44.499
impmnogaopkwpnz4q	新汇悦 RH56F1 仿人五指灵巧手	新汇悦	RH56F1 灵巧手	夹爪	\N	\N	\N	\N	\N	2026-04-07 10:02:44.5	2026-04-07 10:02:44.5
impmnogaopl1j37y9	因时 RH56BFX 五指灵巧手	因时	RH56BFX	夹爪	\N	\N	\N	\N	\N	2026-04-07 10:02:44.5	2026-04-07 10:02:44.5
impmnogaopmoeb6ww	增广 RM-GB-11-40 电动夹爪	增广	RM-GB-11-40	夹爪	\N	\N	\N	\N	\N	2026-04-07 10:02:44.501	2026-04-07 10:02:44.501
impmnogaopmj6xslo	大肯 DK479020000 XY机械臂	大肯	DK479020000	机械臂	\N	\N	\N	\N	\N	2026-04-07 10:02:44.501	2026-04-07 10:02:44.501
impmnogaopnv2hwc1	Trossen WidowX-250 6DOF 机械臂	Trossen	WidowX-250	机械臂	\N	\N	\N	\N	\N	2026-04-07 10:02:44.502	2026-04-07 10:02:44.502
impmnogaopnsigtqn	Trossen PhantomX Pincher 机械臂	Trossen	PhantomX Pincher	机械臂	\N	\N	\N	\N	\N	2026-04-07 10:02:44.502	2026-04-07 10:02:44.502
impmnogaopo2ktywd	宇树 G1 U1 edu 人形机器人	宇树	G1 U1 edu	底盘	\N	\N	\N	\N	\N	2026-04-07 10:02:44.503	2026-04-07 10:02:44.503
impmnogaopo8fwczv	逐迹 Tron-1 EDU 四足机器人	逐迹	Tron-1 EDU	底盘	\N	\N	\N	\N	\N	2026-04-07 10:02:44.503	2026-04-07 10:02:44.503
impmnogaoppb6arq7	赫瓦 GO2 EDU U2 四足机器人	赫瓦	GO2 EDU U2	底盘	\N	\N	\N	\N	\N	2026-04-07 10:02:44.504	2026-04-07 10:02:44.504
impmnogaoppqvzioy	星海图 R1 轮式双臂人形机器人	星海图	R1	底盘	\N	\N	\N	\N	\N	2026-04-07 10:02:44.505	2026-04-07 10:02:44.505
impmnogaopqjuil4k	鲲航 QBOTplatform 单臂轮式协作机器人	鲲航	QBOTplatform	底盘	\N	\N	\N	\N	\N	2026-04-07 10:02:44.505	2026-04-07 10:02:44.505
impmnogaoprrmu8mi	百泉 自动化PH测定模块	百泉	PH测定模块	其他零散硬件	\N	\N	\N	\N	\N	2026-04-07 10:02:44.506	2026-04-07 10:02:44.506
impmnogaoprcvcc25	百泉 自动化容量瓶平摇仪	百泉	容量瓶平摇仪	其他零散硬件	\N	\N	\N	\N	\N	2026-04-07 10:02:44.507	2026-04-07 10:02:44.507
impmnogaopsdyxxyo	睿尔曼 RM65-B 机械臂	睿尔曼	RM65-B	机械臂	\N	\N	\N	\N	\N	2026-04-07 10:02:44.507	2026-04-07 10:02:44.507
impmnogaopt9yd3j1	空循环 LinkTrack P-B UWB定位模块	空循环	LinkTrack P-B	其他零散硬件	\N	\N	\N	\N	\N	2026-04-07 10:02:44.509	2026-04-07 10:02:44.509
impmnogaopujmchmf	联想 ThinkPad T14p 笔记本电脑	联想	ThinkPad T14p	处理器	\N	\N	\N	\N	\N	2026-04-07 10:02:44.51	2026-04-07 10:02:44.51
impmnogaopvbel6ov	Kinova Gen3 Lite 机械臂	Kinova	Gen3 Lite	机械臂	\N	\N	\N	\N	\N	2026-04-07 10:02:44.51	2026-04-07 10:02:44.51
impmnogaopva9604w	悟时 Booster底盘	悟时	Booster底盘	底盘	\N	\N	\N	\N	\N	2026-04-07 10:02:44.511	2026-04-07 10:02:44.511
impmnogaopweyjhow	悟时 Booster Moma 移动操作平台	悟时	Booster Moma	底盘	\N	\N	\N	\N	\N	2026-04-07 10:02:44.511	2026-04-07 10:02:44.511
impmnogaopxho09ce	Eimio 14寸便携触控显示器	Eimio	14寸便携显示器	显示器	\N	\N	\N	\N	\N	2026-04-07 10:02:44.512	2026-04-07 10:02:44.512
imnokxeq9j1y3s	松灵 松灵夹爪	松灵	松灵夹爪	夹爪	\N	\N	\N	\N	\N	2026-04-07 12:12:23.119	2026-04-07 12:12:23.119
imnokxeqddna74	Livox MID 360	Livox	MID 360	雷达	\N	\N	\N	\N	\N	2026-04-07 12:12:23.123	2026-04-07 12:12:23.123
imnokxeqei2sqr	未感 SF-Q96-80	未感	SF-Q96-80	雷达	\N	\N	\N	\N	\N	2026-04-07 12:12:23.124	2026-04-07 12:12:23.124
imnokxeqe2ckpe	未感 SF-SR4000 Plus	未感	SF-SR4000 Plus	雷达	\N	\N	\N	\N	\N	2026-04-07 12:12:23.124	2026-04-07 12:12:23.124
imnokxeqirx3jg	维特智能 HWT9052-485	维特智能	HWT9052-485	IMU	\N	\N	\N	\N	\N	2026-04-07 12:12:23.128	2026-04-07 12:12:23.128
imnokxeqkmk5v1	司南导航 AT360	司南导航	AT360	GPS	\N	\N	\N	\N	\N	2026-04-07 12:12:23.13	2026-04-07 12:12:23.13
imnokxeqmyxy4i	Intel NUC11	Intel	NUC11	处理器	\N	\N	\N	\N	\N	2026-04-07 12:12:23.132	2026-04-07 12:12:23.132
imnokxeqnyr2g9	图为科技 T801S	图为科技	T801S	处理器	\N	\N	\N	\N	\N	2026-04-07 12:12:23.133	2026-04-07 12:12:23.133
imnokxeqo44xvb	Nvidia Orin NX	Nvidia	Orin NX	处理器	\N	\N	\N	\N	\N	2026-04-07 12:12:23.134	2026-04-07 12:12:23.134
imnokxeqrlsv6c	Linksys LGS105交换机	Linksys	LGS105交换机	配件	\N	\N	\N	\N	\N	2026-04-07 12:12:23.136	2026-04-07 12:12:23.136
imnokxeqrm2n8d	IQR IQR云台	IQR	IQR云台	配件	\N	\N	\N	\N	\N	2026-04-07 12:12:23.137	2026-04-07 12:12:23.137
imnokxeqs36o4m	IQR 电源分配板	IQR	电源分配板	配件	\N	\N	\N	\N	\N	2026-04-07 12:12:23.139	2026-04-07 12:12:23.139
imnokxequ06w2d	IQR USB Hub	IQR	USB Hub	配件	\N	\N	\N	\N	\N	2026-04-07 12:12:23.141	2026-04-07 12:12:23.141
imnokxeqwxtw00	松灵 示教器	松灵	示教器	配件	\N	\N	\N	\N	\N	2026-04-07 12:12:23.142	2026-04-07 12:12:23.142
imnokxeqw9qfok	松灵 安装支架	松灵	安装支架	配件	\N	\N	\N	\N	\N	2026-04-07 12:12:23.142	2026-04-07 12:12:23.142
imnokxeqydsdhj	松灵 固定器	松灵	固定器	配件	\N	\N	\N	\N	\N	2026-04-07 12:12:23.144	2026-04-07 12:12:23.144
imnokxer0ob3h2	法洛思 方舱检测设备	法洛思	方舱检测设备	其他零散硬件	\N	\N	\N	\N	\N	2026-04-07 12:12:23.146	2026-04-07 12:12:23.146
imnokxer3ao5k8	中科君达 2D流量测试系统	中科君达	2D流量测试系统	其他零散硬件	\N	\N	\N	\N	\N	2026-04-07 12:12:23.148	2026-04-07 12:12:23.148
imnokxer30cunk	灵匠 AC400无人机	灵匠	AC400无人机	其他零散硬件	\N	\N	\N	\N	\N	2026-04-07 12:12:23.149	2026-04-07 12:12:23.149
imnokxer4fhznv	广东工业大学 无人飞行平台	广东工业大学	无人飞行平台	其他零散硬件	\N	\N	\N	\N	\N	2026-04-07 12:12:23.15	2026-04-07 12:12:23.15
imnokxer5skauf	思腾合力 V100服务器	思腾合力	V100服务器	处理器	\N	\N	\N	\N	\N	2026-04-07 12:12:23.151	2026-04-07 12:12:23.151
imnokxer6oadgi	布鲁克 INVENIO S(IV400)	布鲁克	INVENIO S(IV400)	其他零散硬件	\N	\N	\N	\N	\N	2026-04-07 12:12:23.151	2026-04-07 12:12:23.151
imnokxer6s2sf8	布鲁克 Vertex 70V(IV800)	布鲁克	Vertex 70V(IV800)	其他零散硬件	\N	\N	\N	\N	\N	2026-04-07 12:12:23.152	2026-04-07 12:12:23.152
imnokxer7lckv9	中科进出口 激光共聚焦拉曼光谱仪	中科进出口	激光共聚焦拉曼光谱仪	其他零散硬件	\N	\N	\N	\N	\N	2026-04-07 12:12:23.153	2026-04-07 12:12:23.153
imnokxer855c5e	云深处 Lite3	云深处	Lite3	底盘	\N	\N	\N	\N	\N	2026-04-07 12:12:23.154	2026-04-07 12:12:23.154
imnokxer9p21hx	明纬 DDR-240B-24	明纬	DDR-240B-24	配件	\N	\N	\N	\N	\N	2026-04-07 12:12:23.155	2026-04-07 12:12:23.155
cmno7lsl40000l9botbxpqrbz	维特智能 HWT9053-485	维特智能	HWT9053-485	IMU	\N	\N	\N	\N	\N	2026-04-07 05:59:26.2	2026-04-07 05:59:26.2
cmno7lslq0001l9bod42pef7i	OUSTER OS0-32	OUSTER	OS0-32	雷达	\N	\N	\N	\N	\N	2026-04-07 05:59:26.222	2026-04-07 05:59:26.222
cmno7lslt0002l9bohnenfcp3	Inter NUC11TNHi50L	Inter	NUC11TNHi50L	处理器	\N	\N	\N	\N	\N	2026-04-07 05:59:26.225	2026-04-07 05:59:26.225
cmno7lslx0003l9bo7d1vbq14	米文动力 MIIVII Apex Xavier II256GB SSD 16G内存	米文动力	MIIVII Apex Xavier II256GB SSD 16G内存	处理器	\N	\N	\N	\N	\N	2026-04-07 05:59:26.229	2026-04-07 05:59:26.229
cmno7lsm00004l9bo8pq7n6jo	OUSTER OS0-64	OUSTER	OS0-64	雷达	\N	\N	\N	\N	\N	2026-04-07 05:59:26.232	2026-04-07 05:59:26.232
cmno7lsm20005l9bolfmbcjx0	米文动力 AD10	米文动力	AD10	处理器	\N	\N	\N	\N	\N	2026-04-07 05:59:26.234	2026-04-07 05:59:26.234
cmno7lsm50006l9boogb322z0	OUSTER OS1-32	OUSTER	OS1-32	雷达	\N	\N	\N	\N	\N	2026-04-07 05:59:26.237	2026-04-07 05:59:26.237
cmno7lsm70007l9bohdgp4j8w	RoboSense RS-Helios-16P	RoboSense	RS-Helios-16P	雷达	\N	\N	\N	\N	\N	2026-04-07 05:59:26.239	2026-04-07 05:59:26.239
cmno7lsm80008l9bozf4ubk5w	维辰思 维辰思13.3英寸1080P触摸版	维辰思	维辰思13.3英寸1080P触摸版	显示器	\N	\N	\N	\N	\N	2026-04-07 05:59:26.24	2026-04-07 05:59:26.24
cmno7lsma0009l9bomznbhz93	司南导航 司南M100	司南导航	司南M100	GPS	\N	\N	\N	\N	\N	2026-04-07 05:59:26.242	2026-04-07 05:59:26.242
cmno7lsmc000al9bojnjzos6j	维特智能 HWT6052-485	维特智能	HWT6052-485	IMU	\N	\N	\N	\N	\N	2026-04-07 05:59:26.244	2026-04-07 05:59:26.244
cmno7lsme000bl9bo52099six	维特智能 HWT6053-485	维特智能	HWT6053-485	IMU	\N	\N	\N	\N	\N	2026-04-07 05:59:26.246	2026-04-07 05:59:26.246
cmno7lsmf000cl9bozcsuhf1v	Xsens Xsens   MTi-630R AHRS	Xsens	Xsens   MTi-630R AHRS	IMU	\N	\N	\N	\N	\N	2026-04-07 05:59:26.247	2026-04-07 05:59:26.247
cmno7lsmg000dl9boq82vxg1q	森云智能 SG1-AR0147C-0101-GMSL-H190X	森云智能	SG1-AR0147C-0101-GMSL-H190X	全景相机	\N	\N	\N	\N	\N	2026-04-07 05:59:26.248	2026-04-07 05:59:26.248
cmno7lsmh000el9bo4ayqfi6r	Kinect Kinect DK	Kinect	Kinect DK	深度相机	\N	\N	\N	\N	\N	2026-04-07 05:59:26.249	2026-04-07 05:59:26.249
cmno7lsmj000fl9boou7q4uyw	Xsens Xsens MTi-300 AHRS	Xsens	Xsens MTi-300 AHRS	IMU	\N	\N	\N	\N	\N	2026-04-07 05:59:26.251	2026-04-07 05:59:26.251
cmno7lsmm000gl9boqr380cze	RealSense D435	RealSense	D435	深度相机	\N	\N	\N	\N	\N	2026-04-07 05:59:26.254	2026-04-07 05:59:26.254
cmno7lsmn000hl9bozucduj13	RealSense D455	RealSense	D455	深度相机	\N	\N	\N	\N	\N	2026-04-07 05:59:26.255	2026-04-07 05:59:26.255
cmno7lsmo000il9bo0raaxazm	格纳微科技 GNW-SurPass-A500C	格纳微科技	GNW-SurPass-A500C	IMU	\N	\N	\N	\N	\N	2026-04-07 05:59:26.256	2026-04-07 05:59:26.256
cmno7lsmq000jl9bobgwfv0iz	金士顿 500G m.2 SSD硬盘	金士顿	500G m.2 SSD硬盘	配件	\N	\N	\N	\N	\N	2026-04-07 05:59:26.258	2026-04-07 05:59:26.258
cmno7lsmv000kl9bo5shn9c7o	无线网卡 8260HMW_MINIPCIE 1200M蓝牙4.2	无线网卡	8260HMW_MINIPCIE 1200M蓝牙4.2	配件	\N	\N	\N	\N	\N	2026-04-07 05:59:26.263	2026-04-07 05:59:26.263
cmno7lsmx000ll9boot2jp3kc	IQR云台 智科特云台	IQR云台	智科特云台	配件	\N	\N	\N	\N	\N	2026-04-07 05:59:26.265	2026-04-07 05:59:26.265
cmno7lsmz000ml9bobpohahec	松灵 Bunker	松灵	Bunker	底盘	\N	\N	\N	\N	\N	2026-04-07 05:59:26.267	2026-04-07 05:59:26.267
cmno7lsn0000nl9bobovgvy3t	松灵 Bunker mini	松灵	Bunker mini	底盘	\N	\N	\N	\N	\N	2026-04-07 05:59:26.268	2026-04-07 05:59:26.268
cmno7lsn2000ol9bohbcmal6u	松灵 Scout 2.0	松灵	Scout 2.0	底盘	\N	\N	\N	\N	\N	2026-04-07 05:59:26.27	2026-04-07 05:59:26.27
cmno7lsn4000pl9bosvlchpy6	松灵 Scout mini	松灵	Scout mini	底盘	\N	\N	\N	\N	\N	2026-04-07 05:59:26.272	2026-04-07 05:59:26.272
cmno7lsn8000ql9bojp7fp7qc	松灵 Hunter2.0	松灵	Hunter2.0	底盘	\N	\N	\N	\N	\N	2026-04-07 05:59:26.276	2026-04-07 05:59:26.276
cmno7lsnb000rl9bol61yhvvs	定位导航模块 不含雷达、GPS、NUC、硬盘、内存	定位导航模块	不含雷达、GPS、NUC、硬盘、内存	配件	\N	\N	\N	\N	\N	2026-04-07 05:59:26.279	2026-04-07 05:59:26.279
cmno7lsne000sl9bowxg5ztes	RTK厘米JT808协议 OEM-F9P-4G	RTK厘米JT808协议	OEM-F9P-4G	GPS	\N	\N	\N	\N	\N	2026-04-07 05:59:26.282	2026-04-07 05:59:26.282
cmno7lsnf000tl9bogfuul8zk	内存条 8G	内存条	8G	配件	\N	\N	\N	\N	\N	2026-04-07 05:59:26.283	2026-04-07 05:59:26.283
cmno7lsnh000ul9bohxz2p1oe	越疆 CR5（含皮肤），48V直流	越疆	CR5（含皮肤），48V直流	机械臂	\N	\N	\N	\N	\N	2026-04-07 05:59:26.285	2026-04-07 05:59:26.285
cmno7lsnj000vl9bokls61kqg	Kinova Gen2 7d,2f	Kinova	Gen2 7d,2f	机械臂	\N	\N	\N	\N	\N	2026-04-07 05:59:26.287	2026-04-07 05:59:26.287
cmno7lsnk000wl9booh3ruamt	Robotiq Robotiq 2F	Robotiq	Robotiq 2F	夹爪	\N	\N	\N	\N	\N	2026-04-07 05:59:26.288	2026-04-07 05:59:26.288
cmno7lsnl000xl9bovrsdzvmy	Kinova Gen3 7d,0f	Kinova	Gen3 7d,0f	机械臂	\N	\N	\N	\N	\N	2026-04-07 05:59:26.289	2026-04-07 05:59:26.289
cmno7lsnn000yl9bo2ekhtzwe	Nvidia Jetson AGX Orin 32G	Nvidia	Jetson AGX Orin 32G	处理器	\N	\N	\N	\N	\N	2026-04-07 05:59:26.291	2026-04-07 05:59:26.291
cmno7lsno000zl9bomw4svaz4	Nvidia Jetson AGX Orin 64G	Nvidia	Jetson AGX Orin 64G	处理器	\N	\N	\N	\N	\N	2026-04-07 05:59:26.292	2026-04-07 05:59:26.292
cmno7lsnp0010l9bo0mh71oi5	维特智能 WTRTK-4G	维特智能	WTRTK-4G	GPS	\N	\N	\N	\N	\N	2026-04-07 05:59:26.293	2026-04-07 05:59:26.293
cmno7lsnq0011l9boqj9wgas8	维特智能 WTGPS-300	维特智能	WTGPS-300	GPS	\N	\N	\N	\N	\N	2026-04-07 05:59:26.294	2026-04-07 05:59:26.294
cmno7lsns0012l9bovgs91taj	OUSTER 64线rev7	OUSTER	64线rev7	雷达	\N	\N	\N	\N	\N	2026-04-07 05:59:26.296	2026-04-07 05:59:26.296
cmno7lsnu0013l9borcgr05ou	奥比中光 Femto Bolt	奥比中光	Femto Bolt	深度相机	\N	\N	\N	\N	\N	2026-04-07 05:59:26.298	2026-04-07 05:59:26.298
cmno7lsnw0014l9boc28r5i9z	奥比中光 Femto Mega	奥比中光	Femto Mega	深度相机	\N	\N	\N	\N	\N	2026-04-07 05:59:26.3	2026-04-07 05:59:26.3
cmno7lsnx0015l9borkyu86i9	杂牌 13.3寸4K 60hz 16:9便携显示器电脑副屏	杂牌	13.3寸4K 60hz 16:9便携显示器电脑副屏	显示器	\N	\N	\N	\N	\N	2026-04-07 05:59:26.301	2026-04-07 05:59:26.301
cmno7lsny0016l9bo0tafduny	罗技（Logitech）MK200有线键鼠套装 MK200有线	罗技（Logitech）MK200有线键鼠套装	MK200有线	配件	\N	\N	\N	\N	\N	2026-04-07 05:59:26.302	2026-04-07 05:59:26.302
cmno7lsnz0017l9bo1kygkacb	Franka Research 3	Franka	Research 3	机械臂	\N	\N	\N	\N	\N	2026-04-07 05:59:26.303	2026-04-07 05:59:26.303
cmno7lso00018l9bogfylqr5q	松灵 Ranger mini 3.0	松灵	Ranger mini 3.0	底盘	\N	\N	\N	\N	\N	2026-04-07 05:59:26.304	2026-04-07 05:59:26.304
cmno7lso40019l9bofznh2d1c	松灵 Ranger	松灵	Ranger	底盘	\N	\N	\N	\N	\N	2026-04-07 05:59:26.308	2026-04-07 05:59:26.308
cmno7lso5001al9boafcwme0b	图为科技 T801S （16GB） Orin NX（157Tops）	图为科技	T801S （16GB） Orin NX（157Tops）	处理器	\N	\N	\N	\N	\N	2026-04-07 05:59:26.309	2026-04-07 05:59:26.309
cmno7lso6001bl9boescwigbc	OUSTER OS1-64	OUSTER	OS1-64	雷达	\N	\N	\N	\N	\N	2026-04-07 05:59:26.31	2026-04-07 05:59:26.31
imnokxep3ma4jx	松灵 Limo开发套件	松灵	Limo开发套件	底盘	\N	\N	\N	\N	\N	2026-04-07 12:12:23.077	2026-04-07 12:12:23.077
imnokxepngy0y5	松灵 T-REX	松灵	T-REX	底盘	\N	\N	\N	\N	\N	2026-04-07 12:12:23.096	2026-04-07 12:12:23.096
imnokxeprowx8b	iRobot Create 3	iRobot	Create 3	底盘	\N	\N	\N	\N	\N	2026-04-07 12:12:23.101	2026-04-07 12:12:23.101
imnokxept5hrk9	云深处 山猫M20 Pro	云深处	山猫M20 Pro	底盘	\N	\N	\N	\N	\N	2026-04-07 12:12:23.103	2026-04-07 12:12:23.103
imnokxepu162z8	IQR TB4 Standard	IQR	TB4 Standard	底盘	\N	\N	\N	\N	\N	2026-04-07 12:12:23.104	2026-04-07 12:12:23.104
imnokxepvc67u1	智元 灵犀X1	智元	灵犀X1	底盘	\N	\N	\N	\N	\N	2026-04-07 12:12:23.105	2026-04-07 12:12:23.105
imnokxepv87ro0	松灵 Pika套件	松灵	Pika套件	底盘	\N	\N	\N	\N	\N	2026-04-07 12:12:23.105	2026-04-07 12:12:23.105
imnokxepxc784o	越疆 CR5 AF	越疆	CR5 AF	机械臂	\N	\N	\N	\N	\N	2026-04-07 12:12:23.107	2026-04-07 12:12:23.107
imnokxepyflcbx	越疆 CR5A	越疆	CR5A	机械臂	\N	\N	\N	\N	\N	2026-04-07 12:12:23.108	2026-04-07 12:12:23.108
imnokxeq0ldk4e	越疆 CR5	越疆	CR5	机械臂	\N	\N	\N	\N	\N	2026-04-07 12:12:23.11	2026-04-07 12:12:23.11
imnokxeq1ry05c	Kinova Gen3 7d	Kinova	Gen3 7d	机械臂	\N	\N	\N	\N	\N	2026-04-07 12:12:23.112	2026-04-07 12:12:23.112
imnokxeq7w2dxc	Robotiq Robotiq 3指	Robotiq	Robotiq 3指	夹爪	\N	\N	\N	\N	\N	2026-04-07 12:12:23.117	2026-04-07 12:12:23.117
imnokxer9b9xfp	维特智能 四臂螺旋天线	维特智能	四臂螺旋天线	配件	\N	\N	\N	\N	\N	2026-04-07 12:12:23.155	2026-04-07 12:12:23.155
imnokxercy6h1f	维特智能 蘑菇头天线	维特智能	蘑菇头天线	配件	\N	\N	\N	\N	\N	2026-04-07 12:12:23.159	2026-04-07 12:12:23.159
imnokxererkv7k	大肯 移液空气泵	大肯	移液空气泵	其他零散硬件	\N	\N	\N	\N	\N	2026-04-07 12:12:23.159	2026-04-07 12:12:23.159
imnokxere72u6p	Microsoft Surface Pro 11	Microsoft	Surface Pro 11	处理器	\N	\N	\N	\N	\N	2026-04-07 12:12:23.16	2026-04-07 12:12:23.16
imnokxerf8ehc3	Nvidia CLB Orin NX开发板	Nvidia	CLB Orin NX开发板	处理器	\N	\N	\N	\N	\N	2026-04-07 12:12:23.161	2026-04-07 12:12:23.161
imnokxergyuf37	IQR 柔性夹紧装置	IQR	柔性夹紧装置	夹爪	\N	\N	\N	\N	\N	2026-04-07 12:12:23.162	2026-04-07 12:12:23.162
imnokxerhu4u6r	IQR IQR电源板	IQR	IQR电源板	配件	\N	\N	\N	\N	\N	2026-04-07 12:12:23.163	2026-04-07 12:12:23.163
imnokxerihk8tf	IQR 无线遥控器T28	IQR	无线遥控器T28	配件	\N	\N	\N	\N	\N	2026-04-07 12:12:23.165	2026-04-07 12:12:23.165
imnokxerksnta3	DJI DJI Power 2000	DJI	DJI Power 2000	配件	\N	\N	\N	\N	\N	2026-04-07 12:12:23.166	2026-04-07 12:12:23.166
imnokxerlbht31	倍福 C6930	倍福	C6930	处理器	\N	\N	\N	\N	\N	2026-04-07 12:12:23.167	2026-04-07 12:12:23.167
imnokxermydicl	倍福 M750伺服驱动器	倍福	M750伺服驱动器	其他零散硬件	\N	\N	\N	\N	\N	2026-04-07 12:12:23.168	2026-04-07 12:12:23.168
imnokxern1hp9m	网件 GS105交换机	网件	GS105交换机	配件	\N	\N	\N	\N	\N	2026-04-07 12:12:23.169	2026-04-07 12:12:23.169
i26mntomtk4xtuyb	Stereolabs Zed 2i	Stereolabs	Zed 2i	深度相机	\N	\N	\N	\N	\N	2026-04-11 01:54:58.468	2026-04-11 01:54:58.468
i26mntomtk821lpg	智显达 14寸非触摸显示器	智显达	14寸非触摸显示器	显示器	\N	\N	\N	\N	\N	2026-04-11 01:54:58.471	2026-04-11 01:54:58.471
i26mntomtkawubun	松灵 Pika Ego头戴相机	松灵	Pika Ego头戴相机	摄像头	\N	\N	\N	\N	\N	2026-04-11 01:54:58.473	2026-04-11 01:54:58.473
i26mntomtkcw8ky9	松灵 Pika OS数据背包	松灵	Pika OS数据背包	处理器	\N	\N	\N	\N	\N	2026-04-11 01:54:58.476	2026-04-11 01:54:58.476
i26mntomtke2p44s	超核电子 HI14R3	超核电子	HI14R3	IMU	\N	\N	\N	\N	\N	2026-04-11 01:54:58.477	2026-04-11 01:54:58.477
i26mntomtkfnd1r1	大寰 PGC140-50	大寰	PGC140-50	夹爪	\N	\N	\N	\N	\N	2026-04-11 01:54:58.478	2026-04-11 01:54:58.478
i26mntomtkg9xi9k	因时 RH56E2灵巧手	因时	RH56E2灵巧手	夹爪	\N	\N	\N	\N	\N	2026-04-11 01:54:58.479	2026-04-11 01:54:58.479
i26mntomtkg0un3r	蓝点触控 LB80-200-10	蓝点触控	LB80-200-10	IMU	\N	\N	\N	\N	\N	2026-04-11 01:54:58.48	2026-04-11 01:54:58.48
i26mntomtkiflymo	华硕 ROG NUC	华硕	ROG NUC	处理器	\N	\N	\N	\N	\N	2026-04-11 01:54:58.481	2026-04-11 01:54:58.481
i26mntomtkjml9y5	传芯能源 CX4815016SA01	传芯能源	CX4815016SA01	配件	\N	\N	\N	\N	\N	2026-04-11 01:54:58.483	2026-04-11 01:54:58.483
i26mntomtkklndtw	未知供应商 嵌入式开发板	未知供应商	嵌入式开发板	其他零散硬件	\N	\N	\N	\N	\N	2026-04-11 01:54:58.483	2026-04-11 01:54:58.483
i26mntomtklmhlyr	未知供应商 手持遥控开发模块	未知供应商	手持遥控开发模块	其他零散硬件	\N	\N	\N	\N	\N	2026-04-11 01:54:58.484	2026-04-11 01:54:58.484
i26mntomtklz1lr4	未知供应商 路由器	未知供应商	路由器	配件	\N	\N	\N	\N	\N	2026-04-11 01:54:58.485	2026-04-11 01:54:58.485
i26mntomtkmjudn7	未知供应商 升降模组	未知供应商	升降模组	其他零散硬件	\N	\N	\N	\N	\N	2026-04-11 01:54:58.486	2026-04-11 01:54:58.486
cmngv10cu0000agboy9e90q7b	SICK TiM781 激光雷达	SICK	TiM781	传感器	测量范围: 0.05-25m\n视场角: 270°\n防护等级: IP67\n扫描频率: 15Hz	https://www.sick.com/tim781	\N	\N	\N	2026-04-02 02:32:57.87	2026-04-02 02:32:57.87
cmngv10ei0005agborf1xkgz0	Intel RealSense D455 深度相机	Intel	RealSense D455	传感器	深度范围: 0.4-6m\nFOV: 87°×58°\nUSB 3.1	\N	\N	\N	\N	2026-04-02 02:32:57.93	2026-04-02 02:32:57.93
i24mntp0ygb0gvtp	Clearpath Jackal	Clearpath	Jackal	底盘	\N	\N	\N	\N	\N	2026-04-11 02:05:57.992	2026-04-11 02:05:57.992
i24mntp0ygdofn9w	欧姆龙 LD90	欧姆龙	LD90	底盘	\N	\N	\N	\N	\N	2026-04-11 02:05:57.994	2026-04-11 02:05:57.994
i24mntp0yggvf04i	松灵 Cobot Magic	松灵	Cobot Magic	机械臂	\N	\N	\N	\N	\N	2026-04-11 02:05:57.996	2026-04-11 02:05:57.996
i24mntp0yghf2jkv	UR UR5e	UR	UR5e	机械臂	\N	\N	\N	\N	\N	2026-04-11 02:05:57.997	2026-04-11 02:05:57.997
i24mntp0ygidge1f	越疆 Nova 5	越疆	Nova 5	机械臂	\N	\N	\N	\N	\N	2026-04-11 02:05:57.999	2026-04-11 02:05:57.999
i24mntp0ygkqsplg	Kinova Jaco 7d 3f	Kinova	Jaco 7d 3f	机械臂	\N	\N	\N	\N	\N	2026-04-11 02:05:58	2026-04-11 02:05:58
i24mntp0ygm3baxk	库卡 Kuka iiwa 7 R800	库卡	Kuka iiwa 7 R800	机械臂	\N	\N	\N	\N	\N	2026-04-11 02:05:58.003	2026-04-11 02:05:58.003
i24mntp0ygnltdk1	Trossen PincherX 100	Trossen	PincherX 100	机械臂	\N	\N	\N	\N	\N	2026-04-11 02:05:58.003	2026-04-11 02:05:58.003
i24mntp0ygoxqtl7	Robotiq Robotiq Epick	Robotiq	Robotiq Epick	夹爪	\N	\N	\N	\N	\N	2026-04-11 02:05:58.005	2026-04-11 02:05:58.005
i24mntp0ygp2m39t	大寰 AG-160-95	大寰	AG-160-95	夹爪	\N	\N	\N	\N	\N	2026-04-11 02:05:58.006	2026-04-11 02:05:58.006
i24mntp0ygsf4h4z	RoboSense RS-LiDAR-16	RoboSense	RS-LiDAR-16	雷达	\N	\N	\N	\N	\N	2026-04-11 02:05:58.008	2026-04-11 02:05:58.008
i24mntp0ygtv4hc6	星秒 simo-ls-20h	星秒	simo-ls-20h	雷达	\N	\N	\N	\N	\N	2026-04-11 02:05:58.01	2026-04-11 02:05:58.01
i24mntp0ygvcoovj	Inivation DVXplorer	Inivation	DVXplorer	摄像头	\N	\N	\N	\N	\N	2026-04-11 02:05:58.011	2026-04-11 02:05:58.011
i24mntp0ygwwqxhr	Luxonis OAK-D-Lite	Luxonis	OAK-D-Lite	摄像头	\N	\N	\N	\N	\N	2026-04-11 02:05:58.012	2026-04-11 02:05:58.012
i24mntp0ygxbwi2j	海康威视 HM-TD5767T	海康威视	HM-TD5767T	摄像头	\N	\N	\N	\N	\N	2026-04-11 02:05:58.013	2026-04-11 02:05:58.013
i24mntp0ygykd3hm	维特智能 HWT605-485	维特智能	HWT605-485	IMU	\N	\N	\N	\N	\N	2026-04-11 02:05:58.015	2026-04-11 02:05:58.015
i24mntp0ygz8cwa8	维特智能 YJ901L	维特智能	YJ901L	IMU	\N	\N	\N	\N	\N	2026-04-11 02:05:58.015	2026-04-11 02:05:58.015
i24mntp0yh0ddodg	Gelsight Gelsight Mini	Gelsight	Gelsight Mini	传感器	\N	\N	\N	\N	\N	2026-04-11 02:05:58.016	2026-04-11 02:05:58.016
i24mntp0yh0ex5ak	ATI ATI力矩传感器	ATI	ATI力矩传感器	传感器	\N	\N	\N	\N	\N	2026-04-11 02:05:58.017	2026-04-11 02:05:58.017
i24mntp0yh1690yy	未知供应商 QB-MIX气体检测传感器	未知供应商	QB-MIX气体检测传感器	传感器	\N	\N	\N	\N	\N	2026-04-11 02:05:58.018	2026-04-11 02:05:58.018
i24mntp0yh30dvkj	驰诚电气 复合式气体检测仪	驰诚电气	复合式气体检测仪	传感器	\N	\N	\N	\N	\N	2026-04-11 02:05:58.02	2026-04-11 02:05:58.02
i24mntp0yh5ma5bn	维特智能 WTRTK-982	维特智能	WTRTK-982	GPS	\N	\N	\N	\N	\N	2026-04-11 02:05:58.021	2026-04-11 02:05:58.021
i24mntp0yh87dkcb	Intel NUC12	Intel	NUC12	处理器	\N	\N	\N	\N	\N	2026-04-11 02:05:58.024	2026-04-11 02:05:58.024
i24mntp0yh9uskf4	索泰 Zbox RTX A4500	索泰	Zbox RTX A4500	处理器	\N	\N	\N	\N	\N	2026-04-11 02:05:58.026	2026-04-11 02:05:58.026
i24mntp0yhaqpt7r	DELL Precision T5820	DELL	Precision T5820	处理器	\N	\N	\N	\N	\N	2026-04-11 02:05:58.026	2026-04-11 02:05:58.026
i24mntp0yhaq3h21	思腾合力 IW4224-8GR	思腾合力	IW4224-8GR	处理器	\N	\N	\N	\N	\N	2026-04-11 02:05:58.027	2026-04-11 02:05:58.027
i24mntp0yhboasr1	技嘉 RTX-4090	技嘉	RTX-4090	处理器	\N	\N	\N	\N	\N	2026-04-11 02:05:58.028	2026-04-11 02:05:58.028
i24mntp0yhciqdta	维辰思 13.3寸显示器	维辰思	13.3寸显示器	显示器	\N	\N	\N	\N	\N	2026-04-11 02:05:58.029	2026-04-11 02:05:58.029
i23mntpx7lgzc0t6	松灵 Limo Pro	松灵	Limo Pro	底盘	\N	\N	\N	\N	\N	2026-04-11 02:31:02.835	2026-04-11 02:31:02.835
i23mntpx7lq0kab1	Clearpath Turtlebot 4	Clearpath	Turtlebot 4	底盘	\N	\N	\N	\N	\N	2026-04-11 02:31:02.845	2026-04-11 02:31:02.845
i23mntpx7lr34pxc	IQR TB4 Lite	IQR	TB4 Lite	底盘	\N	\N	\N	\N	\N	2026-04-11 02:31:02.846	2026-04-11 02:31:02.846
i23mntpx7lt7xkpn	宇树 Z1Pro	宇树	Z1Pro	底盘	\N	\N	\N	\N	\N	2026-04-11 02:31:02.847	2026-04-11 02:31:02.847
i23mntpx7luy5dts	UR UR10	UR	UR10	机械臂	\N	\N	\N	\N	\N	2026-04-11 02:31:02.848	2026-04-11 02:31:02.848
i23mntpx7lvixpc4	非夕 Rizon 4	非夕	Rizon 4	机械臂	\N	\N	\N	\N	\N	2026-04-11 02:31:02.85	2026-04-11 02:31:02.85
i23mntpx7lws3tbq	越疆 CR5s	越疆	CR5s	机械臂	\N	\N	\N	\N	\N	2026-04-11 02:31:02.851	2026-04-11 02:31:02.851
i23mntpx7ly64qoy	Kinova Gen3 7d 0f	Kinova	Gen3 7d 0f	机械臂	\N	\N	\N	\N	\N	2026-04-11 02:31:02.853	2026-04-11 02:31:02.853
i23mntpx7m3akiij	Kinova Gen2 7d	Kinova	Gen2 7d	机械臂	\N	\N	\N	\N	\N	2026-04-11 02:31:02.858	2026-04-11 02:31:02.858
i23mntpx7m5rursb	Kinova AM3240 Linear Actuator	Kinova	AM3240 Linear Actuator	机械臂	\N	\N	\N	\N	\N	2026-04-11 02:31:02.86	2026-04-11 02:31:02.86
i23mntpx7m6fv0au	Robotiq Robotiq 85	Robotiq	Robotiq 85	夹爪	\N	\N	\N	\N	\N	2026-04-11 02:31:02.861	2026-04-11 02:31:02.861
i23mntpx7m82q9nd	Robotiq Robotiq 140	Robotiq	Robotiq 140	夹爪	\N	\N	\N	\N	\N	2026-04-11 02:31:02.865	2026-04-11 02:31:02.865
i23mntpx7mcujdx5	慧灵 EFG-100	慧灵	EFG-100	夹爪	\N	\N	\N	\N	\N	2026-04-11 02:31:02.866	2026-04-11 02:31:02.866
i23mntpx7mct865l	慧灵 Z-REG-20	慧灵	Z-REG-20	夹爪	\N	\N	\N	\N	\N	2026-04-11 02:31:02.867	2026-04-11 02:31:02.867
i23mntpx7mektn3h	Robotiq FT300s	Robotiq	FT300s	传感器	\N	\N	\N	\N	\N	2026-04-11 02:31:02.869	2026-04-11 02:31:02.869
i23mntpx7mgrlgpw	Gelsight Digit	Gelsight	Digit	传感器	\N	\N	\N	\N	\N	2026-04-11 02:31:02.871	2026-04-11 02:31:02.871
i23mntpx7mi4p4ha	迈特斯 LX-111	迈特斯	LX-111	传感器	\N	\N	\N	\N	\N	2026-04-11 02:31:02.873	2026-04-11 02:31:02.873
i23mntpx7mkdpyg4	思岚 A1M8	思岚	A1M8	雷达	\N	\N	\N	\N	\N	2026-04-11 02:31:02.875	2026-04-11 02:31:02.875
i23mntpx7mluzdt3	镭神 C32	镭神	C32	雷达	\N	\N	\N	\N	\N	2026-04-11 02:31:02.875	2026-04-11 02:31:02.875
i23mntpx7mpxgll2	Luxonis OAK-D-Pro	Luxonis	OAK-D-Pro	摄像头	\N	\N	\N	\N	\N	2026-04-11 02:31:02.879	2026-04-11 02:31:02.879
i23mntpx7mplrq5j	迈洛 Nano工业相机	迈洛	Nano工业相机	摄像头	\N	\N	\N	\N	\N	2026-04-11 02:31:02.88	2026-04-11 02:31:02.88
i23mntpx7mqr6u6j	Microsoft HoloLens 2	Microsoft	HoloLens 2	其他零散硬件	\N	\N	\N	\N	\N	2026-04-11 02:31:02.881	2026-04-11 02:31:02.881
i23mntpx7mut3hd1	树莓派 树莓派4B	树莓派	树莓派4B	处理器	\N	\N	\N	\N	\N	2026-04-11 02:31:02.885	2026-04-11 02:31:02.885
i23mntpx7mv6fj2n	Intel NUC11幻影峡谷	Intel	NUC11幻影峡谷	处理器	\N	\N	\N	\N	\N	2026-04-11 02:31:02.886	2026-04-11 02:31:02.886
i23mntpx7n05k8in	Robotiq 锁螺丝方案	Robotiq	锁螺丝方案	配件	\N	\N	\N	\N	\N	2026-04-11 02:31:02.89	2026-04-11 02:31:02.89
i23mntpx7n0e9p7z	Clearpath Jackal控制板	Clearpath	Jackal控制板	配件	\N	\N	\N	\N	\N	2026-04-11 02:31:02.891	2026-04-11 02:31:02.891
i23mntpx7n1azd94	Opentrons 移液平台	Opentrons	移液平台	其他零散硬件	\N	\N	\N	\N	\N	2026-04-11 02:31:02.892	2026-04-11 02:31:02.892
i23mntpx7n22w438	华焱 ZKZ-35B钢筋捆扎机	华焱	ZKZ-35B钢筋捆扎机	其他零散硬件	\N	\N	\N	\N	\N	2026-04-11 02:31:02.893	2026-04-11 02:31:02.893
i23mntpx7n3c8iqj	未知供应商 RFID读写器	未知供应商	RFID读写器	其他零散硬件	\N	\N	\N	\N	\N	2026-04-11 02:31:02.893	2026-04-11 02:31:02.893
\.


--
-- Data for Name: hardware_categories; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.hardware_categories (id, name, color, sort_order, created_at) FROM stdin;
cat_imu	IMU	#1677ff	0	2026-04-07 05:57:51.164
cat_radar	雷达	#52c41a	1	2026-04-07 05:57:51.164
cat_cpu	处理器	#722ed1	2	2026-04-07 05:57:51.164
cat_disp	显示器	#fa8c16	3	2026-04-07 05:57:51.164
cat_gps	GPS	#13c2c2	4	2026-04-07 05:57:51.164
cat_pano	全景相机	#eb2f96	5	2026-04-07 05:57:51.164
cat_depth	深度相机	#2f54eb	6	2026-04-07 05:57:51.164
cat_acc	配件	#8c8c8c	7	2026-04-07 05:57:51.164
cat_chassis	底盘	#f5222d	8	2026-04-07 05:57:51.164
cat_arm	机械臂	#fa541c	9	2026-04-07 05:57:51.164
cat_grip	夹爪	#faad14	10	2026-04-07 05:57:51.164
cat_misc	其他零散硬件	#595959	11	2026-04-07 09:38:53.776
i26mntomtgjmge7k	摄像头	#9254de	12	2026-04-11 01:54:58.401
cat_sensor	传感器	#1677ff	13	2026-04-11 02:04:12.6
\.


--
-- Data for Name: hardware_documents; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.hardware_documents (id, hardware_id, title, file_url, file_name, file_size, external_url, uploaded_by, created_at) FROM stdin;
cmno8v9jg0001d2botgu21iao	cmno7lso6001bl9boescwigbc	OS1-64 用户手册	\N	\N	\N	https://static.ouster.dev/sensor-docs/	Vivian	2026-04-07 06:34:47.692
\.


--
-- Data for Name: hardware_drivers; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.hardware_drivers (id, hardware_id, name, description, github_url, file_url, file_name, file_size, version, uploaded_by, created_at) FROM stdin;
cmno8v5cr0000d2boueyor9ee	cmno7lso6001bl9boescwigbc	OUSTER SDK	Official Ouster SDK	https://github.com/ouster-lidar/ouster-sdk	\N	\N	\N	0.10.0	Vivian	2026-04-07 06:34:42.267
\.


--
-- Data for Name: hardware_software; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.hardware_software (id, hardware_id, software_version_id, compatibility, notes, created_at) FROM stdin;
\.


--
-- Data for Name: personal_weekly_reports; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.personal_weekly_reports (id, week_start, week_end, engineer_name, last_week_review, this_week_plan, notes, generated_at, updated_at) FROM stdin;
cmnk0haqw0000atbosvjqajea	2026-03-29 16:00:00	2026-04-05 15:59:59.999	王芳	[]	[{"content":"[待办] 机械结构设计","source":"system","priority":"normal","reason":"","projectInfo":"IQR-2025-055 喷涂机器人"}]	\N	2026-04-04 07:28:54.44	2026-04-04 07:28:54.44
cmnk0harl0001atbo8a3arqza	2026-03-29 16:00:00	2026-04-05 15:59:59.999	李明	[]	[{"content":"[待办] 底座框架设计","source":"system","priority":"high","reason":"下周截止","projectInfo":"IQR-2025-055 喷涂机器人"}]	\N	2026-04-04 07:28:54.465	2026-04-04 07:28:54.465
cmnk0harr0002atbolfiw6me3	2026-03-29 16:00:00	2026-04-05 15:59:59.999	张伟	[]	[{"content":"[待办] 关节模块选型","source":"system","priority":"normal","reason":"","projectInfo":"IQR-2025-055 喷涂机器人"}]	\N	2026-04-04 07:28:54.471	2026-04-04 07:28:54.471
cmnk0hars0003atbocjrb2uqg	2026-03-29 16:00:00	2026-04-05 15:59:59.999	赵强	[]	[{"content":"[待办] 电气系统开发","source":"system","priority":"normal","reason":"","projectInfo":"IQR-2025-055 喷涂机器人"},{"content":"[待办] 驱动电路设计","source":"system","priority":"normal","reason":"","projectInfo":"IQR-2025-055 喷涂机器人"}]	\N	2026-04-04 07:28:54.472	2026-04-04 07:28:54.472
cmnk0harv0004atbostr1uwj8	2026-03-29 16:00:00	2026-04-05 15:59:59.999	全体	[]	[{"content":"[待办] 联调测试","source":"system","priority":"normal","reason":"","projectInfo":"IQR-2025-055 喷涂机器人"}]	\N	2026-04-04 07:28:54.475	2026-04-04 07:28:54.475
cmnk0harz0005atboqe8tjgrb	2026-03-29 16:00:00	2026-04-05 15:59:59.999	张明	[]	[]	\N	2026-04-04 07:28:54.479	2026-04-04 07:28:54.479
cmnn8ym020005ndboqoel2nif	2026-04-05 16:00:00	2026-04-12 15:59:59.999	王芳	[{"content":"机械结构设计","source":"system","completed":false,"projectInfo":"IQR-2025-055 喷涂机器人"}]	[{"content":"[待办] 机械结构设计","source":"system","priority":"normal","reason":"","projectInfo":"IQR-2025-055 喷涂机器人"}]	\N	2026-04-06 13:49:37.634	2026-04-06 13:49:37.634
cmnn8ym0z0006ndboujtjhtgz	2026-04-05 16:00:00	2026-04-12 15:59:59.999	李明	[{"content":"底座框架设计","source":"system","completed":false,"projectInfo":"IQR-2025-055 喷涂机器人"}]	[{"content":"[待办] 底座框架设计","source":"system","priority":"critical","reason":"本周截止（剩余6天）","projectInfo":"IQR-2025-055 喷涂机器人"}]	\N	2026-04-06 13:49:37.667	2026-04-06 13:49:37.667
cmnn8ym110007ndbon15aixho	2026-04-05 16:00:00	2026-04-12 15:59:59.999	张伟	[{"content":"关节模块选型","source":"system","completed":false,"projectInfo":"IQR-2025-055 喷涂机器人"}]	[{"content":"[待办] 关节模块选型","source":"system","priority":"high","reason":"下周截止","projectInfo":"IQR-2025-055 喷涂机器人"}]	\N	2026-04-06 13:49:37.669	2026-04-06 13:49:37.669
cmnn8ym140008ndbo7vq5qetx	2026-04-05 16:00:00	2026-04-12 15:59:59.999	赵强	[{"content":"电气系统开发","source":"system","completed":false,"projectInfo":"IQR-2025-055 喷涂机器人"},{"content":"驱动电路设计","source":"system","completed":false,"projectInfo":"IQR-2025-055 喷涂机器人"}]	[{"content":"[待办] 电气系统开发","source":"system","priority":"normal","reason":"","projectInfo":"IQR-2025-055 喷涂机器人"},{"content":"[待办] 驱动电路设计","source":"system","priority":"normal","reason":"","projectInfo":"IQR-2025-055 喷涂机器人"}]	\N	2026-04-06 13:49:37.672	2026-04-06 13:49:37.672
cmnn8ym150009ndbob77fcyye	2026-04-05 16:00:00	2026-04-12 15:59:59.999	全体	[{"content":"联调测试","source":"system","completed":false,"projectInfo":"IQR-2025-055 喷涂机器人"}]	[{"content":"[待办] 联调测试","source":"system","priority":"normal","reason":"","projectInfo":"IQR-2025-055 喷涂机器人"}]	\N	2026-04-06 13:49:37.673	2026-04-06 13:49:37.673
cmnn8ym17000andbo7y9p0212	2026-04-05 16:00:00	2026-04-12 15:59:59.999	张明	[]	[]	\N	2026-04-06 13:49:37.675	2026-04-06 13:49:37.675
cmnwkulbz000ln9boj8o4gk9g	2026-04-12 16:00:00	2026-04-19 15:59:59.999	王佐杰	[{"content":"调试+使用说明","source":"system","completed":true,"projectInfo":"IQR-9528 北航杭州研究院 睿尔曼"},{"content":"MPC控制器总结","source":"system","completed":true,"projectInfo":"IQR-9589 南京农机所-开发项目"},{"content":"客户测试后的二轮修复","source":"system","completed":true,"projectInfo":"IQR-9589 南京农机所-开发项目"},{"content":"现场部署调试","source":"system","completed":true,"projectInfo":"IQR-9589 南京农机所-开发项目"},{"content":"米文返场修","source":"system","completed":true,"projectInfo":"IQR-9528 北航杭州研究院 睿尔曼"},{"content":"一天收尾","source":"system","completed":true,"projectInfo":"IQR-9528 北航杭州研究院 睿尔曼"},{"content":"平蒸站视觉标定与整体测试","source":"system","completed":true,"projectInfo":"IQR-9371 军事科学院 防化研究院（郑老师）"},{"content":"开关门电机驱动开发测试","source":"system","completed":true,"projectInfo":"IQR-9651 中科院物理所-Booster Moma"},{"content":"行架任务流程编写与测试（进度50%）","source":"system","completed":false,"projectInfo":"IQR-9651 中科院物理所-Booster Moma"}]	[{"content":"[进行中] 行架任务流程编写与测试","source":"system","priority":"high","reason":"已逾期10天","projectInfo":"IQR-9651 中科院物理所-Booster Moma"}]	\N	2026-04-13 02:32:21.119	2026-04-13 02:32:21.119
cmnwkulc6000mn9bogrzu3spd	2026-04-12 16:00:00	2026-04-19 15:59:59.999	黄谦	[{"content":"客户提出问题修复","source":"system","completed":true,"projectInfo":"IQR-9589 南京农机所-开发项目"},{"content":"现场设备调试","source":"system","completed":true,"projectInfo":"IQR-9624 北京信息科技大学"},{"content":"VLA方案","source":"system","completed":true,"projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"定位功能","source":"system","completed":true,"projectInfo":"IQR-9459 西安电子科技大学14台上装"},{"content":"通信详细方案与初步规划","source":"system","completed":true,"projectInfo":"IQR-9459 西安电子科技大学14台上装"},{"content":"数采设备使用与VLA方案尝试+松灵机械臂测试","source":"system","completed":true,"projectInfo":"IQR-2026-研发-软件规划 研发项目-软件规划"},{"content":"和飞潺去国科大完成松灵支持","source":"system","completed":true,"projectInfo":"IQR-2026-销售支持 2026 销售支持"},{"content":"招聘会","source":"system","completed":true,"projectInfo":"IQR-2026-销售支持 2026 销售支持"},{"content":"VLA一阶段方案尝试","source":"system","completed":true,"projectInfo":"IQR-2026-研发-软件规划 研发项目-软件规划"}]	[]	\N	2026-04-13 02:32:21.126	2026-04-13 02:32:21.126
cmnwkulc8000nn9bogafyouf2	2026-04-12 16:00:00	2026-04-19 15:59:59.999	刘航	[{"content":"梅卡曼德真实物料操作测试","source":"system","completed":true,"projectInfo":"IQR-9651 中科院物理所-Booster Moma"},{"content":"机械臂故障测试","source":"system","completed":true,"projectInfo":"IQR-9371 军事科学院 防化研究院（郑老师）"},{"content":"机器人执行方案评审","source":"system","completed":true,"projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"开关门电机基础测试","source":"system","completed":true,"projectInfo":"IQR-9651 中科院物理所-Booster Moma"},{"content":"AGV返修","source":"system","completed":true,"projectInfo":"IQR-9651 中科院物理所-Booster Moma"},{"content":"国电检测产品展示","source":"system","completed":true,"projectInfo":"IQR-2026-销售支持 2026 销售支持"},{"content":"样品库和移动机器人测试（进度50%）","source":"system","completed":false,"projectInfo":"IQR-9651 中科院物理所-Booster Moma"},{"content":"多机验收简化方案进一步完善确认（进度50%）","source":"system","completed":false,"projectInfo":"IQR-9459 西安电子科技大学14台上装"},{"content":"二十所支持（进度50%）","source":"system","completed":false,"projectInfo":"IQR-9459 西安电子科技大学14台上装"},{"content":"AMR安全性方案及开发（进度50%）","source":"system","completed":false,"projectInfo":"IQR-9651 中科院物理所-Booster Moma"},{"content":"严格标准版固定（进度30%）","source":"system","completed":false,"projectInfo":"IQR-2026-研发-上装 研发项目-上装"},{"content":"26年各业务方向软件研发方向规划更新（进度30%）","source":"system","completed":false,"projectInfo":"IQR-2026-研发-软件规划 研发项目-软件规划"}]	[{"content":"[进行中] 样品库和移动机器人测试","source":"system","priority":"high","reason":"已逾期4天，且并行6个任务","projectInfo":"IQR-9651 中科院物理所-Booster Moma"},{"content":"[进行中] 二十所支持","source":"system","priority":"high","reason":"已逾期13天，且并行6个任务","projectInfo":"IQR-9459 西安电子科技大学14台上装"},{"content":"[进行中] AMR安全性方案及开发","source":"system","priority":"high","reason":"已逾期10天，且并行6个任务","projectInfo":"IQR-9651 中科院物理所-Booster Moma"},{"content":"[进行中] 严格标准版固定","source":"system","priority":"high","reason":"并行6个任务，工作量较重","projectInfo":"IQR-2026-研发-上装 研发项目-上装"},{"content":"[进行中] 26年各业务方向软件研发方向规划更新","source":"system","priority":"high","reason":"已逾期10天，且并行6个任务","projectInfo":"IQR-2026-研发-软件规划 研发项目-软件规划"},{"content":"[进行中] 多机验收简化方案进一步完善确认","source":"system","priority":"critical","reason":"已逾期14天（超过2周），且并行6个任务","projectInfo":"IQR-9459 西安电子科技大学14台上装"}]	\N	2026-04-13 02:32:21.128	2026-04-13 02:32:21.128
cmnwkulca000on9boenx46myv	2026-04-12 16:00:00	2026-04-19 15:59:59.999	武永禄	[{"content":"测试方案评审","source":"system","completed":true,"projectInfo":"IQR-9651 中科院物理所-Booster Moma"},{"content":"物理所项目部署、测试安排","source":"system","completed":true,"projectInfo":"IQR-9651 中科院物理所-Booster Moma"},{"content":"项目进入综合调试","source":"system","completed":true,"projectInfo":"IQR-9651 中科院物理所-Booster Moma"},{"content":"内部验收方案评审","source":"system","completed":true,"projectInfo":"IQR-9565 方舱检测"},{"content":"测试方案评审","source":"system","completed":true,"projectInfo":"IQR-9565 方舱检测"},{"content":"物理所现场部署","source":"system","completed":true,"projectInfo":"IQR-9651 中科院物理所-Booster Moma"},{"content":"内部综合测试完成（进度50%）","source":"system","completed":false,"projectInfo":"IQR-9651 中科院物理所-Booster Moma"},{"content":"方舱耗材测试（进度50%）","source":"system","completed":false,"projectInfo":"IQR-9565 方舱检测"},{"content":"内部验收（进度30%）","source":"system","completed":false,"projectInfo":"IQR-9565 方舱检测"},{"content":"设备交付用户（进度50%）","source":"system","completed":false,"projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"}]	[{"content":"[进行中] 内部综合测试完成","source":"system","priority":"high","reason":"已逾期4天，且并行4个任务","projectInfo":"IQR-9651 中科院物理所-Booster Moma"},{"content":"[里程碑] 设备交付用户","source":"system","priority":"high","reason":"并行4个任务，工作量较重","projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"[进行中] 方舱耗材测试","source":"system","priority":"critical","reason":"已逾期59天（超过2周），且并行4个任务","projectInfo":"IQR-9565 方舱检测"},{"content":"[里程碑] 内部验收","source":"system","priority":"critical","reason":"本周截止（剩余4天），且并行4个任务","projectInfo":"IQR-9565 方舱检测"}]	\N	2026-04-13 02:32:21.13	2026-04-13 02:32:21.13
cmnwkulcd000pn9bou8493l2v	2026-04-12 16:00:00	2026-04-19 15:59:59.999	姚文瑞, 李雨辰, 刘航	[{"content":"测试具体流程方法","source":"system","completed":true,"projectInfo":"IQR-9651 中科院物理所-Booster Moma"}]	[]	\N	2026-04-13 02:32:21.133	2026-04-13 02:32:21.133
cmnwkulcf000qn9bokhw7d5jp	2026-04-12 16:00:00	2026-04-19 15:59:59.999	张宗义	[{"content":"3月10日 硬件全部到齐","source":"system","completed":true,"projectInfo":"IQR-9651 中科院物理所-Booster Moma"},{"content":"南科大项目的BOM/安排","source":"system","completed":true,"projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"项目启动会","source":"system","completed":true,"projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"完成整体研发进度安排（进度30%）","source":"system","completed":false,"projectInfo":"IQR-2026-研发-上装 研发项目-上装"},{"content":"提供一款更小尺寸的booster -mona的尺寸给符总（结构要求）（进度30%）","source":"system","completed":false,"projectInfo":"IQR-2026-研发-上装 研发项目-上装"}]	[{"content":"[进行中] 完成整体研发进度安排","source":"system","priority":"high","reason":"已逾期13天","projectInfo":"IQR-2026-研发-上装 研发项目-上装"},{"content":"[进行中] 提供一款更小尺寸的booster -mona的尺寸给符总（结构要求）","source":"system","priority":"critical","reason":"已逾期16天（超过2周）","projectInfo":"IQR-2026-研发-上装 研发项目-上装"}]	\N	2026-04-13 02:32:21.135	2026-04-13 02:32:21.135
cmnwkulcn000rn9boxzugdll4	2026-04-12 16:00:00	2026-04-19 15:59:59.999	姚文瑞	[{"content":"售后表单提交系统","source":"system","completed":true,"projectInfo":"IQR-2026-研发-软件规划 研发项目-软件规划"},{"content":"第三方测试对接（进度50%）","source":"system","completed":false,"projectInfo":"IQR-9651 中科院物理所-Booster Moma"},{"content":"软件方案评审（进度50%）","source":"system","completed":false,"projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"中台测试（进度30%）","source":"system","completed":false,"projectInfo":"IQR-9565 方舱检测"},{"content":"中台开发测试（进度30%）","source":"system","completed":false,"projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"}]	[{"content":"[进行中] 中台测试","source":"system","priority":"high","reason":"已逾期3天，且并行4个任务","projectInfo":"IQR-9565 方舱检测"},{"content":"[里程碑] 中台开发测试","source":"system","priority":"high","reason":"并行4个任务，工作量较重","projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"[进行中] 第三方测试对接","source":"system","priority":"critical","reason":"已逾期29天（超过2周），且并行4个任务","projectInfo":"IQR-9651 中科院物理所-Booster Moma"},{"content":"[进行中] 软件方案评审","source":"system","priority":"critical","reason":"已逾期31天（超过2周），且并行4个任务","projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"}]	\N	2026-04-13 02:32:21.143	2026-04-13 02:32:21.143
cmnwkulcp000sn9boftjwwwxk	2026-04-12 16:00:00	2026-04-19 15:59:59.999	李雨辰	[{"content":"硬件调试","source":"system","completed":true,"projectInfo":"IQR-9565 方舱检测"}]	[]	\N	2026-04-13 02:32:21.145	2026-04-13 02:32:21.145
cmnwkulcr000tn9bocwp1xlqg	2026-04-12 16:00:00	2026-04-19 15:59:59.999	王佐杰, 刘航	[{"content":"单车避障功能优化测试，使用ranger测试","source":"system","completed":true,"projectInfo":"IQR-9589 南京农机所-开发项目"}]	[]	\N	2026-04-13 02:32:21.147	2026-04-13 02:32:21.147
cmnwkulct000un9bo2eehcugc	2026-04-12 16:00:00	2026-04-19 15:59:59.999	黄谦, 刘航	[{"content":"对已完成新部署简化功能进行测试（进度50%）","source":"system","completed":false,"projectInfo":"IQR-9459 西安电子科技大学14台上装"}]	[{"content":"[进行中] 对已完成新部署简化功能进行测试","source":"system","priority":"high","reason":"已逾期10天","projectInfo":"IQR-9459 西安电子科技大学14台上装"}]	\N	2026-04-13 02:32:21.149	2026-04-13 02:32:21.149
cmnwkulcv000vn9boban0jaso	2026-04-12 16:00:00	2026-04-19 15:59:59.999	高红雷	[{"content":"项目对接","source":"system","completed":true,"projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"结构设计","source":"system","completed":true,"projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"涡旋混匀仪、结构、自动化适配修改","source":"system","completed":true,"projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"培养皿翻转模块，旋转电机、夹爪、升降电机","source":"system","completed":true,"projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"扫码模块（进度30%）","source":"system","completed":false,"projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"离心机，采购、测绘、固定结构（进度30%）","source":"system","completed":false,"projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"移液模组，大肯桁架（加液、移液器、开盖），移液工作位置（进度30%）","source":"system","completed":false,"projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"涂布模块，结构、高温消毒、涂布工具（进度30%）","source":"system","completed":false,"projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"培养箱，采购、测绘、固定结构（进度30%）","source":"system","completed":false,"projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"高清相机，相机、镜头、电源线、网线（进度30%）","source":"system","completed":false,"projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"机械臂（进度30%）","source":"system","completed":false,"projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"Franka夹爪设计（无快换）（进度30%）","source":"system","completed":false,"projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"夹取可达性，干涉排查（进度30%）","source":"system","completed":false,"projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"整机设计（进度30%）","source":"system","completed":false,"projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"铝型材框架、桌板、辅件、装配、运费（进度30%）","source":"system","completed":false,"projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"采购下单（进度30%）","source":"system","completed":false,"projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"机械出图（进度30%）","source":"system","completed":false,"projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"外包加工件（进度30%）","source":"system","completed":false,"projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"常规物料采购（进度30%）","source":"system","completed":false,"projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"结构装配测试（进度30%）","source":"system","completed":false,"projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"}]	[{"content":"[进行中] 夹取可达性，干涉排查","source":"system","priority":"high","reason":"下周截止，且并行16个任务","projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"[进行中] 整机设计","source":"system","priority":"high","reason":"下周截止，且并行16个任务","projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"[进行中] 铝型材框架、桌板、辅件、装配、运费","source":"system","priority":"high","reason":"下周截止，且并行16个任务","projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"[进行中] 采购下单","source":"system","priority":"high","reason":"并行16个任务，工作量较重","projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"[进行中] 机械出图","source":"system","priority":"high","reason":"并行16个任务，工作量较重","projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"[进行中] 外包加工件","source":"system","priority":"high","reason":"并行16个任务，工作量较重","projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"[进行中] 常规物料采购","source":"system","priority":"high","reason":"下周截止，且并行16个任务","projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"[进行中] 结构装配测试","source":"system","priority":"high","reason":"并行16个任务，工作量较重","projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"[进行中] 扫码模块","source":"system","priority":"critical","reason":"本周截止（剩余3天），且并行16个任务","projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"[进行中] 离心机，采购、测绘、固定结构","source":"system","priority":"critical","reason":"本周截止（剩余3天），且并行16个任务","projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"[进行中] 移液模组，大肯桁架（加液、移液器、开盖），移液工作位置","source":"system","priority":"critical","reason":"本周截止（剩余3天），且并行16个任务","projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"[进行中] 涂布模块，结构、高温消毒、涂布工具","source":"system","priority":"critical","reason":"本周截止（剩余3天），且并行16个任务","projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"[进行中] 培养箱，采购、测绘、固定结构","source":"system","priority":"critical","reason":"本周截止（剩余3天），且并行16个任务","projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"[进行中] 高清相机，相机、镜头、电源线、网线","source":"system","priority":"critical","reason":"本周截止（剩余3天），且并行16个任务","projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"[进行中] 机械臂","source":"system","priority":"critical","reason":"本周截止（剩余3天），且并行16个任务","projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"},{"content":"[进行中] Franka夹爪设计（无快换）","source":"system","priority":"critical","reason":"本周截止（剩余3天），且并行16个任务","projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"}]	\N	2026-04-13 02:32:21.151	2026-04-13 02:32:21.151
cmnwkulcy000wn9bo92qioeuj	2026-04-12 16:00:00	2026-04-19 15:59:59.999	张宗义, 武永禄, 姚文瑞	[{"content":"计算机等设备（进度30%）","source":"system","completed":false,"projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"}]	[{"content":"[进行中] 计算机等设备","source":"system","priority":"high","reason":"已逾期3天","projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"}]	\N	2026-04-13 02:32:21.154	2026-04-13 02:32:21.154
cmnwkulcz000xn9boctjs6qi2	2026-04-12 16:00:00	2026-04-19 15:59:59.999	武永禄, 任鹏飞	[{"content":"结构和电气装配（进度30%）","source":"system","completed":false,"projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"}]	[{"content":"[进行中] 结构和电气装配","source":"system","priority":"critical","reason":"本周截止（剩余4天）","projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"}]	\N	2026-04-13 02:32:21.155	2026-04-13 02:32:21.155
cmnwkuld1000yn9bo73nsqelm	2026-04-12 16:00:00	2026-04-19 15:59:59.999	武永禄, 王佐杰, 李雨辰	[{"content":"系统联调（进度30%）","source":"system","completed":false,"projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"}]	[{"content":"[进行中] 系统联调","source":"system","priority":"normal","reason":"","projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"}]	\N	2026-04-13 02:32:21.157	2026-04-13 02:32:21.157
cmnwkuld2000zn9bovaxatc7q	2026-04-12 16:00:00	2026-04-19 15:59:59.999	武永禄, 李雨辰	[{"content":"3月23日有项目检查，3月20日去完成设备启动和调试","source":"system","completed":true,"projectInfo":"IQR-9447 无人生物安全实验室"},{"content":"内部综合测试完成（进度30%）","source":"system","completed":false,"projectInfo":"IQR-9565 方舱检测"}]	[{"content":"[进行中] 内部综合测试完成","source":"system","priority":"high","reason":"已逾期3天","projectInfo":"IQR-9565 方舱检测"}]	\N	2026-04-13 02:32:21.158	2026-04-13 02:32:21.158
cmnwkuld40010n9boy0tw0trj	2026-04-12 16:00:00	2026-04-19 15:59:59.999	高红雷, 刘航, 任鹏飞	[{"content":"仪器交互测试开发（进度50%）","source":"system","completed":false,"projectInfo":"IQR-9651 中科院物理所-Booster Moma"}]	[{"content":"[进行中] 仪器交互测试开发","source":"system","priority":"critical","reason":"已逾期19天（超过2周）","projectInfo":"IQR-9651 中科院物理所-Booster Moma"}]	\N	2026-04-13 02:32:21.16	2026-04-13 02:32:21.16
cmnwkuld50011n9boub66foeb	2026-04-12 16:00:00	2026-04-19 15:59:59.999	姚文瑞, 刘航	[{"content":"中台测试完成（进度30%）","source":"system","completed":false,"projectInfo":"IQR-9651 中科院物理所-Booster Moma"}]	[{"content":"[进行中] 中台测试完成","source":"system","priority":"high","reason":"下周截止","projectInfo":"IQR-9651 中科院物理所-Booster Moma"}]	\N	2026-04-13 02:32:21.161	2026-04-13 02:32:21.161
cmnwkuld70012n9bopxhewrqe	2026-04-12 16:00:00	2026-04-19 15:59:59.999	刘航, 李雨辰	[{"content":"机器人测试（进度30%）","source":"system","completed":false,"projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"}]	[{"content":"[里程碑] 机器人测试","source":"system","priority":"critical","reason":"本周截止（剩余4天）","projectInfo":"IQR-9614-1 南方科技大学-材料费（智科特）"}]	\N	2026-04-13 02:32:21.163	2026-04-13 02:32:21.163
cmnwkuld90013n9bol43t62h7	2026-04-12 16:00:00	2026-04-19 15:59:59.999	刘航, 王佐杰	[{"content":"防化恢复与测试","source":"system","completed":true,"projectInfo":"IQR-9371 军事科学院 防化研究院（郑老师）"},{"content":"功能展示","source":"system","completed":true,"projectInfo":"IQR-9371 军事科学院 防化研究院（郑老师）"}]	[]	\N	2026-04-13 02:32:21.166	2026-04-13 02:32:21.166
cmnwkuldb0014n9bol48r4vsy	2026-04-12 16:00:00	2026-04-19 15:59:59.999	武永禄, 刘航, 王佐杰	[{"content":"物理所现场部署执行（进度30%）","source":"system","completed":false,"projectInfo":"IQR-9651 中科院物理所-Booster Moma"}]	[{"content":"[进行中] 物理所现场部署执行","source":"system","priority":"critical","reason":"本周截止（剩余4天）","projectInfo":"IQR-9651 中科院物理所-Booster Moma"}]	\N	2026-04-13 02:32:21.167	2026-04-13 02:32:21.167
cmnwkuldd0015n9boyon5gyvm	2026-04-12 16:00:00	2026-04-19 15:59:59.999	刘航, 武永禄	[{"content":"稳定性测试（进度30%）","source":"system","completed":false,"projectInfo":"IQR-9651 中科院物理所-Booster Moma"}]	[{"content":"[进行中] 稳定性测试","source":"system","priority":"high","reason":"下周截止","projectInfo":"IQR-9651 中科院物理所-Booster Moma"}]	\N	2026-04-13 02:32:21.169	2026-04-13 02:32:21.169
cmnwkulde0016n9boqxbob4mt	2026-04-12 16:00:00	2026-04-19 15:59:59.999	刘航, 黄谦, 王佐杰, 王薇	[{"content":"多机功能明确与开发（进度30%）","source":"system","completed":false,"projectInfo":"IQR-9459 西安电子科技大学14台上装"}]	[{"content":"[进行中] 多机功能明确与开发","source":"system","priority":"high","reason":"已逾期3天","projectInfo":"IQR-9459 西安电子科技大学14台上装"}]	\N	2026-04-13 02:32:21.17	2026-04-13 02:32:21.17
cmnwkuldf0017n9bow8swwipb	2026-04-12 16:00:00	2026-04-19 15:59:59.999	刘航, 姚文瑞, 王薇	[{"content":"AI赋能方案计划与实施尝试","source":"system","completed":true,"projectInfo":"IQR-2026-研发-软件规划 研发项目-软件规划"}]	[]	\N	2026-04-13 02:32:21.171	2026-04-13 02:32:21.171
cmnwkuldh0018n9bowwe2ixu6	2026-04-12 16:00:00	2026-04-19 15:59:59.999	杨飞潺, 王薇	[{"content":"方案实施（进度30%）","source":"system","completed":false,"projectInfo":"IQR-2026-研发-软件规划 研发项目-软件规划"}]	[{"content":"[进行中] 方案实施","source":"system","priority":"high","reason":"已逾期13天","projectInfo":"IQR-2026-研发-软件规划 研发项目-软件规划"}]	\N	2026-04-13 02:32:21.173	2026-04-13 02:32:21.173
cmnwkuldi0019n9bo7un7l6ql	2026-04-12 16:00:00	2026-04-19 15:59:59.999	张宗义, 武永禄, 杨飞潺, 王薇	[{"content":"完成第一轮研发新品讨论，并且确定调研内容和目标","source":"system","completed":true,"projectInfo":"IQR-2026-研发-上装 研发项目-上装"}]	[]	\N	2026-04-13 02:32:21.174	2026-04-13 02:32:21.174
cmnwkuldj001an9boj6negzah	2026-04-12 16:00:00	2026-04-19 15:59:59.999	杨飞潺	[{"content":"市场调研","source":"system","completed":true,"projectInfo":"IQR-2026-研发-自动加粉 研发项目-自动加粉"},{"content":"其他开源硬件选择（进度30%）","source":"system","completed":false,"projectInfo":"IQR-2026-研发-上装 研发项目-上装"}]	[{"content":"[里程碑] 其他开源硬件选择","source":"system","priority":"high","reason":"已逾期10天","projectInfo":"IQR-2026-研发-上装 研发项目-上装"}]	\N	2026-04-13 02:32:21.175	2026-04-13 02:32:21.175
cmnwkuldm001bn9boy7j36wwf	2026-04-12 16:00:00	2026-04-19 15:59:59.999	刘航, 黄谦	[{"content":"客户接待，产品功能准备","source":"system","completed":true,"projectInfo":"IQR-2026-销售支持 2026 销售支持"}]	[]	\N	2026-04-13 02:32:21.178	2026-04-13 02:32:21.178
cmnwkuldo001cn9bo0i80u22s	2026-04-12 16:00:00	2026-04-19 15:59:59.999	刘星雨	[]	[]	\N	2026-04-13 02:32:21.18	2026-04-13 02:32:21.18
\.


--
-- Data for Name: project_hardware; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.project_hardware (id, project_id, hardware_id, quantity, notes, created_at, purchase_date) FROM stdin;
imnokxerzn750o	impmnofhccinujxih	impmnogaopdqlxvou	1	供应商: 东莞松灵科技有限公司	2026-04-07 12:12:23.182	2025-12-23 00:00:00
imnokxes9967dd	impmnofhcding7aab	impmnogaopweyjhow	2	供应商: 深圳悟时	2026-04-07 12:12:23.191	\N
imnokxeselnx8q	impmnofhcding7aab	imnokxepxc784o	1	供应商: 北京费斯孚尔自动化有限公司	2026-04-07 12:12:23.197	2026-01-21 00:00:00
imnokxesgtq4kk	impmnofhcding7aab	impmnogaopmj6xslo	1	供应商: 深圳市大肯科技有限公司	2026-04-07 12:12:23.198	2026-01-27 00:00:00
imnokxeshpvc9i	impmnofhcding7aab	imnokxeqs36o4m	1	\N	2026-04-07 12:12:23.199	2026-03-31 00:00:00
imnokxesje7nr3	impmnofhceaqlxa75	impmnogaopa2uh4m0	16	供应商: 东莞松灵科技有限公司	2026-04-07 12:12:23.201	\N
imnokxeskuurug	impmnofhceaqlxa75	imnokxeq9j1y3s	8	供应商: 东莞松灵科技有限公司	2026-04-07 12:12:23.202	\N
imnokxesmmdg7k	impmnofhceaqlxa75	imnokxeqwxtw00	8	供应商: 东莞松灵科技有限公司	2026-04-07 12:12:23.204	\N
imnokxesolopzk	impmnofhceaqlxa75	impmnogaopefmtx87	12	供应商: 东莞松灵科技有限公司	2026-04-07 12:12:23.206	\N
imnokxesqhop4r	impmnofhceaqlxa75	impmnogaopcac6jjr	4	供应商: 东莞松灵科技有限公司	2026-04-07 12:12:23.208	\N
imnokxesr5udov	impmnofhceaqlxa75	imnokxeqw9qfok	4	供应商: 东莞松灵科技有限公司	2026-04-07 12:12:23.209	\N
imnokxest4xfw2	impmnofhceg9sszjp	impmnogaopdqlxvou	1	供应商: 东莞松灵科技有限公司	2026-04-07 12:12:23.211	2025-12-23 00:00:00
imnokxesua5opz	impmnofhcehobvh5a	impmnogaopt9yd3j1	7	供应商: 深圳空循环科技有限公司	2026-04-07 12:12:23.211	2025-12-11 00:00:00
imnokxesv1lw5h	impmnofhcexfpwc51	cmno7lso00018l9bogfylqr5q	1	供应商: 东莞松灵科技有限公司	2026-04-07 12:12:23.213	2025-12-23 00:00:00
imnokxesw6io7i	impmnofhceyhszxkh	impmnogaopva9604w	1	\N	2026-04-07 12:12:23.214	\N
imnokxesyc8wrk	impmnofhcf2rzeli5	impmnogaopdqlxvou	1	供应商: 东莞松灵科技有限公司	2026-04-07 12:12:23.216	2025-11-05 00:00:00
imnokxeszd60qb	impmnofhcf2rzeli5	impmnogaophm1qcnu	1	供应商: 深圳文满科技有限公司	2026-04-07 12:12:23.217	2025-11-05 00:00:00
imnokxet0s763g	impmnofhcf2rzeli5	cmno7lsnu0013l9borcgr05ou	1	供应商: 奥比中光科技集团股份有限公司	2026-04-07 12:12:23.218	2025-11-05 00:00:00
imnokxet2ftvid	impmnofhcf2rzeli5	cmno7lsmc000al9bojnjzos6j	1	供应商: 深圳维特智能科技有限公司	2026-04-07 12:12:23.22	2025-11-05 00:00:00
imnokxet4ousnj	impmnofhcf2rzeli5	cmno7lsnp0010l9bo0mh71oi5	1	供应商: 深圳维特智能科技有限公司	2026-04-07 12:12:23.222	2025-11-05 00:00:00
imnokxet564hl2	impmnofhcf2rzeli5	imnokxeqkmk5v1	1	\N	2026-04-07 12:12:23.222	2025-11-05 00:00:00
imnokxet61r08t	impmnofhcf2rzeli5	impmnogaopxho09ce	1	\N	2026-04-07 12:12:23.224	\N
imnokxet7bbspz	impmnofhcf2rzeli5	imnokxeqnyr2g9	1	\N	2026-04-07 12:12:23.225	\N
imnokxet92s94t	impmnofhcf2rzeli5	imnokxeqrlsv6c	1	\N	2026-04-07 12:12:23.226	\N
imnokxet9of57u	impmnofhcf2rzeli5	imnokxeqrm2n8d	1	SN: PTU2131450271	2026-04-07 12:12:23.227	\N
imnokxetahwvek	impmnofhcf2rzeli5	imnokxequ06w2d	1	\N	2026-04-07 12:12:23.228	\N
imnokxetb9i4wm	impmnofhcf2rzeli5	imnokxeqs36o4m	1	\N	2026-04-07 12:12:23.229	\N
imnokxetd4xujz	impmnofhcfeg1ij4n	imnokxept5hrk9	4	供应商: 杭州云深处科技有限公司	2026-04-07 12:12:23.23	2025-11-04 00:00:00
imnokxete9jd8q	impmnofhcfeg1ij4n	impmnogaop60oyad2	2	供应商: 河北墨思智能科技有限公司	2026-04-07 12:12:23.232	2025-11-10 00:00:00
imnokxetfreyyt	impmnofhcfeg1ij4n	impmnogaopf1n53ma	1	供应商: 欣志机器人系统（昆山）有限公司	2026-04-07 12:12:23.233	2025-11-12 00:00:00
imnokxetga4hsc	impmnofhcfeg1ij4n	impmnogaopva9604w	1	供应商: 深圳悟时	2026-04-07 12:12:23.235	2025-11-14 00:00:00
imnokxetijaix0	impmnofhcfeg1ij4n	imnokxepyflcbx	2	供应商: 北京费斯孚尔自动化有限公司	2026-04-07 12:12:23.236	2025-11-14 00:00:00
imnokxetjpdsj0	impmnofhcfeg1ij4n	imnokxeq1ry05c	1	供应商: Kinova	2026-04-07 12:12:23.237	2025-11-14 00:00:00
imnokxetk7ctt4	impmnofhcfeg1ij4n	imnokxer3ao5k8	1	供应商: 合肥中科君达视界技术股份有限公司	2026-04-07 12:12:23.238	2025-11-19 00:00:00
imnokxetloqztm	impmnofhcfeg1ij4n	impmnogaopkwpnz4q	1	供应商: 苏州市新汇悦电气自动化有限公司	2026-04-07 12:12:23.238	2025-11-27 00:00:00
imnokxetmw9wup	impmnofhcfeg1ij4n	imnokxeq0ldk4e	1	供应商: 世纪合赢自动化设备（济南）有限公司	2026-04-07 12:12:23.24	2025-12-04 00:00:00
imnokxetncsa5f	impmnofhcfeg1ij4n	cmno7lsmm000gl9boqr380cze	1	SN: 344422071616000000K38179-111	2026-04-07 12:12:23.24	2025-12-23 00:00:00
imnokxetoh7ig4	impmnofhcfeg1ij4n	imnokxer4fhznv	1	供应商: 广东工业大学	2026-04-07 12:12:23.242	2026-01-05 00:00:00
imnokxetqjp3zv	impmnofhcfeg1ij4n	imnokxeqrlsv6c	1	\N	2026-04-07 12:12:23.243	2026-01-07 00:00:00
imnokxetqz2y7w	impmnofhcfeg1ij4n	imnokxer30cunk	5	供应商: 成都灵匠科技有限公司	2026-04-07 12:12:23.244	2026-03-12 00:00:00
imnokxetrj9v4f	impmnofhcfeg1ij4n	impmnogaopa2uh4m0	1	供应商: 松灵	2026-04-07 12:12:23.246	2026-03-21 00:00:00
imnokxettselow	impmnofhcfy8uq538	cmno7lsn8000ql9bojp7fp7qc	1	供应商: 东莞松灵科技有限公司	2026-04-07 12:12:23.247	2025-11-12 00:00:00
imnokxetvilj4t	impmnofhcfy8uq538	imnokxeqo44xvb	1	\N	2026-04-07 12:12:23.249	2025-11-17 00:00:00
imnokxetxz7sfp	impmnofhcfy8uq538	imnokxer9p21hx	1	\N	2026-04-07 12:12:23.25	2025-11-27 00:00:00
imnokxetxsuhei	impmnofhcfy8uq538	imnokxeqs36o4m	1	\N	2026-04-07 12:12:23.251	2025-12-01 00:00:00
imnokxetyci2fy	impmnofhcgbxefivd	cmno7lsn2000ol9bohbcmal6u	1	供应商: 东莞松灵科技有限公司（AGX-0520251011-9622#）	2026-04-07 12:12:23.252	2025-10-13 00:00:00
imnokxeu0kdnu7	impmnofhcgbxefivd	imnokxeqnyr2g9	1	\N	2026-04-07 12:12:23.253	\N
imnokxeu0dv7pg	impmnofhcgbxefivd	impmnogaopxho09ce	1	\N	2026-04-07 12:12:23.254	\N
imnokxeu1eo2ie	impmnofhcgbxefivd	cmno7lsmc000al9bojnjzos6j	1	\N	2026-04-07 12:12:23.255	\N
imnokxeu3py3f4	impmnofhcgbxefivd	imnokxeqrm2n8d	1	\N	2026-04-07 12:12:23.257	\N
imnokxeu4s8t9b	impmnofhcgbxefivd	imnokxequ06w2d	1	\N	2026-04-07 12:12:23.258	\N
imnokxeu5vdxdd	impmnofhcgbxefivd	impmnogaophm1qcnu	1	供应商: 深圳文满科技有限公司	2026-04-07 12:12:23.259	2025-10-20 00:00:00
imnokxeu6fcezd	impmnofhcgbxefivd	cmno7lsnp0010l9bo0mh71oi5	1	供应商: 深圳维特智能科技有限公司	2026-04-07 12:12:23.26	2025-10-20 00:00:00
imnokxeu7ezs5d	impmnofhcgbxefivd	cmno7lsnu0013l9borcgr05ou	1	供应商: 奥比中光科技集团股份有限公司	2026-04-07 12:12:23.261	2025-10-21 00:00:00
imnokxeu80k1kp	impmnofhcgbxefivd	imnokxeqrlsv6c	1	\N	2026-04-07 12:12:23.263	2025-10-21 00:00:00
imnokxeuai6e3i	impmnofhcgbxefivd	imnokxeqkmk5v1	1	\N	2026-04-07 12:12:23.264	2025-10-21 00:00:00
imnokxeuduf826	impmnofhch4m3whk8	cmno7lso00018l9bogfylqr5q	5	供应商: 东莞松灵科技有限公司	2026-04-07 12:12:23.267	2025-10-10 00:00:00
imnokxeue5ofhp	impmnofhch6nny9l9	impmnogaopbs3gp94	2	供应商: 东莞松灵科技有限公司	2026-04-07 12:12:23.268	\N
imnokxeuf96409	impmnofhch6nny9l9	impmnogaopa2uh4m0	2	供应商: 东莞松灵科技有限公司	2026-04-07 12:12:23.269	\N
imnokxeug79ynl	impmnofhch6nny9l9	imnokxeq9j1y3s	2	供应商: 东莞松灵科技有限公司	2026-04-07 12:12:23.27	\N
imnokxeuhunhtc	impmnofhch6nny9l9	imnokxeqydsdhj	2	供应商: 东莞松灵科技有限公司	2026-04-07 12:12:23.271	\N
imnokxeujtgmbd	impmnofhchabwg9wz	cmno7lsnz0017l9bo1kygkacb	1	供应商: 上海义昂智能科技有限公司	2026-04-07 12:12:23.273	2025-10-21 00:00:00
imnokxeul8oxj9	impmnofhchccvubb2	impmnogaopvbel6ov	3	SN: WO588488-0, WO588488-0, WO588489-0, WO588490-0 | 供应商: Kinova	2026-04-07 12:12:23.274	2025-10-21 00:00:00
imnokxeumtycn3	impmnofhchdjtejmd	impmnogaopnsigtqn	3	供应商: 北京小芽科技有限公司	2026-04-07 12:12:23.276	2025-09-23 00:00:00
imnokxeunidvly	impmnofhchdjtejmd	imnokxeprowx8b	3	\N	2026-04-07 12:12:23.276	2025-10-28 00:00:00
imnokxeun08rgv	impmnofhchdjtejmd	cmno7lsmm000gl9boqr380cze	1	SN: 344422074966000000K38179-111	2026-04-07 12:12:23.277	\N
imnokxev5qdm4q	impmnofhchdjtejmd	cmno7lsmc000al9bojnjzos6j	3	供应商: 深圳维特智能科技有限公司	2026-04-07 12:12:23.295	2025-09-24 00:00:00
imnokxev9gy11h	impmnofhchdjtejmd	impmnogaophl2ltly	3	供应商: 合肥启何科技有限公司	2026-04-07 12:12:23.299	2025-10-22 00:00:00
imnokxevb6i1ti	impmnofhchdjtejmd	imnokxeqrm2n8d	3	SN: PTU2131450291	2026-04-07 12:12:23.301	2025-10-28 00:00:00
imnokxevd6su4k	impmnofhchdjtejmd	imnokxequ06w2d	3	\N	2026-04-07 12:12:23.303	2025-10-28 00:00:00
imnokxeve0bq5y	impmnofhchdjtejmd	imnokxeqs36o4m	3	\N	2026-04-07 12:12:23.304	2025-10-28 00:00:00
imnokxevfhihin	impmnofhchdjtejmd	imnokxerihk8tf	3	\N	2026-04-07 12:12:23.305	2025-10-28 00:00:00
imnokxevg3nl68	impmnofhciesfbvli	impmnogaopkrgd140	3	供应商: 简智新创（北京）机器人科技有限公司	2026-04-07 12:12:23.307	2026-01-06 00:00:00
imnokxevjw8frq	impmnofhciktx34fz	imnokxepu162z8	1	SN: ERS2351008	2026-04-07 12:12:23.309	\N
imnokxevle9mha	impmnofhcilvoriho	impmnogaopva9604w	1	供应商: 深圳悟时	2026-04-07 12:12:23.311	2025-08-28 00:00:00
imnokxevm4ne90	impmnofhcilvoriho	imnokxepyflcbx	1	供应商: 北京费斯孚尔自动化有限公司	2026-04-07 12:12:23.312	2025-08-28 00:00:00
imnokxevobqlic	impmnofhcio1lptsc	cmno7lso00018l9bogfylqr5q	1	供应商: 东莞松灵科技有限公司	2026-04-07 12:12:23.314	2025-07-22 00:00:00
imnokxevrqd5xd	impmnofhcir383j60	cmno7lsn4000pl9bosvlchpy6	1	供应商: 东莞松灵科技有限公司	2026-04-07 12:12:23.317	\N
imnokxevsts38c	impmnofhcir383j60	imnokxeq9j1y3s	1	供应商: 松灵机器人（东莞）有限公司	2026-04-07 12:12:23.318	\N
imnokxevtd2hm6	impmnofhcir383j60	cmno7lsn2000ol9bohbcmal6u	1	供应商: 松灵机器人（东莞）有限公司	2026-04-07 12:12:23.319	\N
imnokxevvfmn40	impmnofhciz2r126a	imnokxerksnta3	1	\N	2026-04-07 12:12:23.32	2025-09-28 00:00:00
imnokxevwl0j3d	impmnofhcj61py3ic	imnokxer5skauf	1	供应商: 思腾合力(天津) 科技有限公司	2026-04-07 12:12:23.322	2024-01-31 00:00:00
imnokxevxu57qq	impmnofhcjarflyfk	imnokxeqrm2n8d	1	SN: PTU2131450251 | 供应商: 智科特自制	2026-04-07 12:12:23.323	\N
imnokxew1g8zoj	impmnofhcjarflyfk	imnokxeq1ry05c	1	SN: WO584180-0, WO584180-0 | 供应商: Kinova	2026-04-07 12:12:23.327	2025-06-05 00:00:00
imnokxew3lyek0	impmnofhcjarflyfk	impmnogaopl1j37y9	1	供应商: 深圳市因时机器人科技有限公司	2026-04-07 12:12:23.329	2025-06-04 00:00:00
imnokxew575gl3	impmnofhcjarflyfk	impmnogaopa2uh4m0	1	供应商: 松灵机器人（东莞）有限公司	2026-04-07 12:12:23.331	2025-05-26 00:00:00
imnokxew6exb5j	impmnofhcjarflyfk	imnokxeq9j1y3s	2	供应商: 松灵机器人（东莞）有限公司	2026-04-07 12:12:23.332	2025-05-26 00:00:00
imnokxew9hvd79	impmnofhcjgt91tt6	imnokxer0ob3h2	2	供应商: 法洛思科技（深圳）有限公司	2026-04-07 12:12:23.335	2025-08-28 00:00:00
imnokxewb4ofn1	impmnofhcjgt91tt6	imnokxererkv7k	1	供应商: 深圳市大肯科技有限公司	2026-04-07 12:12:23.337	2025-12-05 00:00:00
imnokxewdgnwrw	impmnofhcjgt91tt6	impmnogaopxho09ce	1	\N	2026-04-07 12:12:23.34	2026-01-15 00:00:00
imnokxewcmovp9	impmnofhcjgt91tt6	imnokxeqrlsv6c	2		2026-04-07 12:12:23.338	2026-01-15 00:00:00
imnokxewi9157e	impmnofhcjtpgytyy	impmnogaoppqvzioy	1	供应商: 苏州星海图动力科技有限公司	2026-04-07 12:12:23.344	2025-04-15 00:00:00
imnokxewjetjs6	impmnofhcjtpgytyy	impmnogaopqjuil4k	1	供应商: 上海鲲航智能科技有限公司	2026-04-07 12:12:23.345	2025-05-30 00:00:00
imnokxewmg3159	impmnofhcjxjd422a	imnokxeq9j1y3s	2	供应商: 松灵机器人（东莞）有限公司	2026-04-07 12:12:23.347	\N
imnokxewomn0xh	impmnofhck5t8o7jd	cmno7lsn2000ol9bohbcmal6u	16	供应商: 松灵机器人（东莞）有限公司	2026-04-07 12:12:23.35	2025-03-03 00:00:00
imnokxewrqdv24	impmnofhck5t8o7jd	cmno7lsmc000al9bojnjzos6j	16	供应商: 深圳维特智能	2026-04-07 12:12:23.352	2025-03-03 00:00:00
imnokxewssek4v	impmnofhck5t8o7jd	cmno7lsnp0010l9bo0mh71oi5	16	供应商: 深圳维特智能	2026-04-07 12:12:23.353	2025-03-03 00:00:00
imnokxewu28qp4	impmnofhck5t8o7jd	impmnogaopxho09ce	16	供应商: 京东商家-公司支付	2026-04-07 12:12:23.355	2025-03-11 00:00:00
imnokxewwtnh6d	impmnofhck5t8o7jd	cmno7lsnu0013l9borcgr05ou	16	供应商: 奥比中光	2026-04-07 12:12:23.358	2025-03-11 00:00:00
imnokxewxylfii	impmnofhck5t8o7jd	cmno7lsm20005l9bolfmbcjx0	16	供应商: 米文动力	2026-04-07 12:12:23.36	2025-03-11 00:00:00
imnokxex0zy2dy	impmnofhck5t8o7jd	impmnogaophm1qcnu	16	供应商: 深圳市速腾聚创科技有限公司	2026-04-07 12:12:23.362	2025-03-12 00:00:00
imnokxex11wyz7	impmnofhck5t8o7jd	imnokxerhu4u6r	16	供应商: 智科特自制	2026-04-07 12:12:23.363	\N
imnokxex4acl2k	impmnofhck5t8o7jd	imnokxeqrm2n8d	16	供应商: 智科特自制	2026-04-07 12:12:23.366	2025-04-27 00:00:00
imnokxex6ydhas	impmnofhck5t8o7jd	imnokxequ06w2d	16	供应商: acasis旗舰店	2026-04-07 12:12:23.368	2025-03-25 00:00:00
imnokxex8cp5vf	impmnofhck5t8o7jd	impmnogaopujmchmf	1	\N	2026-04-07 12:12:23.371	2025-07-02 00:00:00
imnokxexahni7i	impmnofhclilt6yp7	imnokxeqydsdhj	1	供应商: 松灵机器人（东莞）有限公司	2026-04-07 12:12:23.373	2025-11-20 00:00:00
imnokxexcse3dt	impmnofhclilt6yp7	imnokxepxc784o	1	供应商: 北京费斯孚尔自动化有限公司	2026-04-07 12:12:23.374	2025-12-10 00:00:00
imnokxexd1r45s	impmnofhclilt6yp7	impmnogaopjoqk5oq	1	供应商: 慧灵科技（深圳）有限公司	2026-04-07 12:12:23.374	2025-12-10 00:00:00
imnokxexfdt6oo	impmnofhcln8x4w5h	imnokxer7lckv9	1	供应商: 广东省中科进出口有限公司	2026-04-07 12:12:23.377	\N
imnokxexg2y967	impmnofhclru3fwh7	impmnogaop60oyad2	3	供应商: 河北墨思智能科技有限公司	2026-04-07 12:12:23.378	2025-11-10 00:00:00
imnokxexjbazw5	impmnofhclru3fwh7	cmno7lso6001bl9boescwigbc	1	\N	2026-04-07 12:12:23.38	2025-11-25 00:00:00
imnokxexkcmazh	impmnofhclru3fwh7	imnokxeqrm2n8d	1	\N	2026-04-07 12:12:23.383	2025-11-25 00:00:00
imnokxexmfzije	impmnofhclru3fwh7	imnokxequ06w2d	1	\N	2026-04-07 12:12:23.384	2025-11-25 00:00:00
imnokxexnewo4g	impmnofhclru3fwh7	cmno7lsnw0014l9boc28r5i9z	1	供应商: 奥比中光京东店	2026-04-07 12:12:23.385	2025-11-19 00:00:00
imnokxexo6g9qc	impmnofhclru3fwh7	cmno7lsl40000l9botbxpqrbz	1	供应商: 维特	2026-04-07 12:12:23.386	2025-11-18 00:00:00
imnokxexqsey5d	impmnofhclru3fwh7	cmno7lsnp0010l9bo0mh71oi5	1	供应商: 维特	2026-04-07 12:12:23.388	2025-11-18 00:00:00
imnokxexrihy8p	impmnofhclru3fwh7	cmno7lsm20005l9bolfmbcjx0	1	供应商: 米文动力	2026-04-07 12:12:23.388	2025-11-17 00:00:00
imnokxexrix9bz	impmnofhclru3fwh7	imnokxern1hp9m	1	\N	2026-04-07 12:12:23.389	2025-12-12 00:00:00
imnokxexs9ap4w	impmnofhclru3fwh7	impmnogaopkwpnz4q	1	供应商: 苏州市新汇悦电气自动化有限公司	2026-04-07 12:12:23.39	2025-12-18 00:00:00
imnokxexmzsqxl	impmnofhclru3fwh7	imnokxeqs36o4m	2		2026-04-07 12:12:23.383	2025-11-25 00:00:00
imnokxexxif698	impmnofhcmeza9rcj	impmnogaopo2ktywd	1	供应商: 宇树	2026-04-07 12:12:23.395	\N
imnokxexy5tbfq	impmnofhcmeza9rcj	impmnogaopo8fwczv	1	供应商: 深圳逐迹动力科技有限公司	2026-04-07 12:12:23.396	2025-05-30 00:00:00
imnokxexz31kip	impmnofhcmgfhjc3h	impmnogaoppb6arq7	3	供应商: 杭州赫瓦机器人技术开发有限公司	2026-04-07 12:12:23.397	2025-03-10 00:00:00
imnokxey0h0upv	impmnofhcmgfhjc3h	imnokxeqddna74	3	供应商: 上海波特率智能科技有限公司（淘宝线下）	2026-04-07 12:12:23.398	2025-03-05 00:00:00
imnokxey1qvfc2	impmnofhcmgfhjc3h	impmnogaopnv2hwc1	1	供应商: 北京小芽科技 Trosen Robotics（Frich）	2026-04-07 12:12:23.399	2025-04-25 00:00:00
imnokxey2tx3em	impmnofhcmgfhjc3h	cmno7lsmm000gl9boqr380cze	1	供应商: 库存	2026-04-07 12:12:23.4	2025-05-26 00:00:00
imnokxey3okdag	impmnofhcmku1d9s9	cmno7lso40019l9bofznh2d1c	1	供应商: 松灵机器人（东莞）有限公司	2026-04-07 12:12:23.401	2025-02-18 00:00:00
imnokxey4goye1	impmnofhcmku1d9s9	imnokxepngy0y5	1	供应商: 松灵机器人（东莞）有限公司	2026-04-07 12:12:23.402	2025-12-10 00:00:00
imnokxey5wepyo	impmnofhcmku1d9s9	cmno7lsnu0013l9borcgr05ou	1	供应商: 奥比中光	2026-04-07 12:12:23.403	2025-04-16 00:00:00
imnokxey6rhhyu	impmnofhcmku1d9s9	impmnogaopxho09ce	1	\N	2026-04-07 12:12:23.403	2025-04-16 00:00:00
imnokxey6ml4rh	impmnofhcmku1d9s9	cmno7lslq0001l9bod42pef7i	1	供应商: Ouster	2026-04-07 12:12:23.405	\N
imnokxey8gwd15	impmnofhcmku1d9s9	imnokxeqirx3jg	1	\N	2026-04-07 12:12:23.405	\N
imnokxey9rcr1u	impmnofhcmku1d9s9	imnokxeqrlsv6c	1	\N	2026-04-07 12:12:23.406	\N
imnokxey9d8dui	impmnofhcmku1d9s9	imnokxeqrm2n8d	1	\N	2026-04-07 12:12:23.407	\N
imnokxeyacb4h3	impmnofhcmku1d9s9	imnokxequ06w2d	1	\N	2026-04-07 12:12:23.408	\N
imnokxeyb3mavv	impmnofhcmku1d9s9	impmnogaopbs3gp94	6	供应商: 松灵机器人（东莞）有限公司	2026-04-07 12:12:23.409	2025-04-15 00:00:00
imnokxeyc13xaf	impmnofhcmku1d9s9	imnokxep3ma4jx	6	供应商: 松灵机器人（东莞）有限公司	2026-04-07 12:12:23.411	2025-04-15 00:00:00
cmnpi3pop0000itboo7iwl8m8	impmnofhcmgfhjc3h	imnokxeqirx3jg	1	sn123455	2026-04-08 03:41:04.585	\N
i26mntomtkxaebco	i26mntomtkqgoi9k	cmno7lsn2000ol9bohbcmal6u	3	供应商: 东莞松灵科技有限公司	2026-04-11 01:54:58.497	2026-03-31 00:00:00
i26mntomtl126zoa	i26mntomtkqgoi9k	i26mntomtk4xtuyb	3	供应商: 深圳市蓝海翔龙科技有限公司	2026-04-11 01:54:58.501	2026-04-02 00:00:00
i26mntomtl49e069	i26mntomtkqgoi9k	i26mntomtk821lpg	3	\N	2026-04-11 01:54:58.503	2026-04-05 00:00:00
i26mntomtl5olsvk	i26mntomtkqgoi9k	cmno7lsno000zl9bomw4svaz4	3	供应商: 湖南创乐博智能科技有限公司	2026-04-11 01:54:58.505	2026-03-31 00:00:00
i26mntomtl6lsw9e	i26mntomtkqgoi9k	imnokxeqw9qfok	3	供应商: 东莞松灵科技有限公司	2026-04-11 01:54:58.506	2026-03-31 00:00:00
i26mntomtl8z99iu	i26mntomtl7ru038	i26mntomtkawubun	1	供应商: 东莞松灵科技有限公司	2026-04-11 01:54:58.508	2026-03-25 00:00:00
i26mntomtl91jjj1	i26mntomtl7ru038	i26mntomtkcw8ky9	1	供应商: 东莞松灵科技有限公司	2026-04-11 01:54:58.509	2026-03-25 00:00:00
i26mntomtlbss8o4	i26mntomtlaukjc4	i26mntomtkklndtw	2	\N	2026-04-11 01:54:58.51	\N
i26mntomtlcnnt52	i26mntomtlaukjc4	i26mntomtklmhlyr	2	\N	2026-04-11 01:54:58.512	\N
i26mntomtlg88g08	i26mntomtlfip9au	cmno7lsnz0017l9bo1kygkacb	1	\N	2026-04-11 01:54:58.516	\N
i26mntomtlj3s5px	i26mntomtlhd8ixi	i26mntomtkklndtw	2	\N	2026-04-11 01:54:58.519	\N
i26mntomtlofdamn	i26mntomtlmv2gyi	cmno7lso40019l9bofznh2d1c	1	供应商: 松灵	2026-04-11 01:54:58.523	2026-01-29 00:00:00
i26mntomtlpcenph	i26mntomtlmv2gyi	impmnogaophm1qcnu	1	供应商: 深圳文满科技有限公司	2026-04-11 01:54:58.525	2026-01-22 00:00:00
i26mntomtlr9xehp	i26mntomtlmv2gyi	i26mntomtke2p44s	1	供应商: 京东网店	2026-04-11 01:54:58.526	2026-01-23 00:00:00
i26mntomtlsekqw4	i26mntomtlmv2gyi	i26mntomtkfnd1r1	1	供应商: 世纪合赢自动化设备（济南）有限公司	2026-04-11 01:54:58.527	2026-01-22 00:00:00
i26mntomtlt95k5s	i26mntomtlmv2gyi	i26mntomtkg9xi9k	1	供应商: 苏州市新汇悦电气自动化有限公司	2026-04-11 01:54:58.528	2026-01-22 00:00:00
i26mntomtluuij5y	i26mntomtlmv2gyi	i26mntomtkg0un3r	1	供应商: 蓝点触控(北京)科技有限公司	2026-04-11 01:54:58.529	2026-01-22 00:00:00
i26mntomtlxqg6vo	i26mntomtlmv2gyi	i26mntomtkiflymo	4060	供应商: 京东	2026-04-11 01:54:58.532	2026-01-23 00:00:00
i26mntomtlydypk1	i26mntomtlmv2gyi	i26mntomtkjml9y5	4815016	供应商: 深圳市传芯能源科技有限公司	2026-04-11 01:54:58.535	2026-01-22 00:00:00
i24mntp0yhnlbehp	i24mntp0yhhyaftl	i24mntp0yghf2jkv	2	供应商: 河北墨思智能科技有限公司	2026-04-11 02:05:58.039	2025-01-20 00:00:00
i24mntp0yhrek545	i24mntp0yhhyaftl	imnokxeq7w2dxc	2	供应商: Robotiq	2026-04-11 02:05:58.044	2025-01-20 00:00:00
i24mntp0yht5ohz3	i24mntp0yhhyaftl	cmno7lso40019l9bofznh2d1c	1	供应商: 松灵机器人（东莞）有限公司	2026-04-11 02:05:58.045	2025-02-10 00:00:00
i24mntp0yhvjhgww	i24mntp0yhhyaftl	cmno7lslq0001l9bod42pef7i	1	\N	2026-04-11 02:05:58.048	\N
i24mntp0yhxry25v	i24mntp0yhhyaftl	cmno7lsl40000l9botbxpqrbz	1	供应商: 深圳维特智能	2026-04-11 02:05:58.05	2024-12-26 00:00:00
i24mntp0yhze7mwi	i24mntp0yhhyaftl	cmno7lsnp0010l9bo0mh71oi5	1	供应商: 深圳维特智能	2026-04-11 02:05:58.052	2025-01-09 00:00:00
i24mntp0yi0g31pr	i24mntp0yhhyaftl	cmno7lsnw0014l9boc28r5i9z	1	SN: CL3J83P000C	2026-04-11 02:05:58.053	2025-01-13 00:00:00
i24mntp0yi1zusmd	i24mntp0yhhyaftl	cmno7lsm20005l9bolfmbcjx0	1	供应商: 米文动力	2026-04-11 02:05:58.054	2025-01-10 00:00:00
i24mntp0yi3yj9ym	i24mntp0yhhyaftl	imnokxeqs36o4m	1	SN: PAU014320158	2026-04-11 02:05:58.055	2025-02-12 00:00:00
i24mntp0yi4yk7vw	i24mntp0yhhyaftl	imnokxeqrm2n8d	1	SN: PTU2131440212	2026-04-11 02:05:58.056	2025-02-12 00:00:00
i24mntp0yi5mjh5h	i24mntp0yhhyaftl	imnokxequ06w2d	1	\N	2026-04-11 02:05:58.057	2025-02-25 00:00:00
i24mntp0yi7sglxd	i24mntp0yi66tb8u	imnokxeq9j1y3s	1	供应商: 松灵机器人（东莞）有限公司	2026-04-11 02:05:58.06	\N
i24mntp0yi9hq2pl	i24mntp0yi66tb8u	imnokxeqydsdhj	1	供应商: 松灵机器人（东莞）有限公司	2026-04-11 02:05:58.061	\N
i24mntp0yian12pd	i24mntp0yi9d0lu5	imnokxeqrm2n8d	1	SN: PTU2131440214	2026-04-11 02:05:58.063	2025-01-16 00:00:00
i24mntp0yibh84sk	i24mntp0yi9d0lu5	cmno7lsnu0013l9borcgr05ou	1	供应商: 奥比中光	2026-04-11 02:05:58.064	2025-01-15 00:00:00
i24mntp0yidaws7b	i24mntp0yicxguv7	cmno7lsn2000ol9bohbcmal6u	3	SN: SA210101030104005100001 | 供应商: 松灵机器人（东莞）有限公司	2026-04-11 02:05:58.066	2024-12-26 00:00:00
i24mntp0yieb27ng	i24mntp0yicxguv7	cmno7lsnu0013l9borcgr05ou	3	供应商: 奥比中光	2026-04-11 02:05:58.067	2024-12-31 00:00:00
i24mntp0yigiy2op	i24mntp0yicxguv7	cmno7lsm20005l9bolfmbcjx0	3	供应商: 宁波米文动力科技有限公司	2026-04-11 02:05:58.068	2024-12-31 00:00:00
i24mntp0yihcy941	i24mntp0yicxguv7	cmno7lsnp0010l9bo0mh71oi5	3	供应商: 深圳维特智能	2026-04-11 02:05:58.07	2024-12-31 00:00:00
i24mntp0yii9rnu5	i24mntp0yicxguv7	cmno7lsmc000al9bojnjzos6j	3	供应商: 深圳维特智能	2026-04-11 02:05:58.071	2024-12-31 00:00:00
i24mntp0yijp5fw8	i24mntp0yicxguv7	imnokxequ06w2d	3	\N	2026-04-11 02:05:58.072	2025-01-08 00:00:00
i24mntp0yiku2wjx	i24mntp0yicxguv7	imnokxeqrm2n8d	3	SN: PTU2131440206, PTU2131440209, PTU2131440210	2026-04-11 02:05:58.072	2025-01-09 00:00:00
i24mntp0yily9l3h	i24mntp0yicxguv7	imnokxeqs36o4m	3	SN: PAU014320154, PAU014320155, PAU014320156	2026-04-11 02:05:58.073	2025-01-09 00:00:00
i24mntp0yimljhma	i24mntp0yicxguv7	cmno7lso6001bl9boescwigbc	3	\N	2026-04-11 02:05:58.075	2025-01-20 00:00:00
i24mntp0yiq9jkrn	i24mntp0yip92c17	impmnogaopweyjhow	1	供应商: 深圳悟时创新科技有限公司	2026-04-11 02:05:58.078	2024-11-18 00:00:00
i24mntp0yisjlexm	i24mntp0yip92c17	imnokxeqrm2n8d	1	SN: PTU2131440201	2026-04-11 02:05:58.081	2024-11-18 00:00:00
i24mntp0yituc0og	i24mntp0yip92c17	imnokxeq1ry05c	1	\N	2026-04-11 02:05:58.082	2025-01-06 00:00:00
imnokxeyeny19e	impmnofhcnk82gq8s	impmnogaopmoeb6ww	2	供应商: 佛山市增广智能科技有限公司	2026-04-07 12:12:23.412	2024-11-07 00:00:00
i24mntp0yiwdz3x5	i24mntp0yiv3nct2	impmnogaopdqlxvou	1	供应商: 松灵机器人（东莞）有限公司	2026-04-11 02:05:58.085	2024-10-22 00:00:00
i24mntp0yix3t1ez	i24mntp0yiv3nct2	cmno7lsmm000gl9boqr380cze	1	供应商: 深圳市明晟瑞达电子科技有限公司	2026-04-11 02:05:58.086	2024-10-23 00:00:00
i24mntp0yiyrvj91	i24mntp0yiv3nct2	imnokxeqs36o4m	1	\N	2026-04-11 02:05:58.087	\N
i24mntp0yj0x00im	i24mntp0yize0thm	imnokxeprowx8b	1	\N	2026-04-11 02:05:58.088	\N
i24mntp0yj08ik99	i24mntp0yize0thm	i24mntp0ygnltdk1	1	供应商: Trossen	2026-04-11 02:05:58.089	2024-11-22 00:00:00
i24mntp0yj185rue	i24mntp0yize0thm	impmnogaophl2ltly	1	\N	2026-04-11 02:05:58.09	2024-11-22 00:00:00
i24mntp0yj2gv6lm	i24mntp0yize0thm	cmno7lsmm000gl9boqr380cze	1	\N	2026-04-11 02:05:58.091	2024-11-22 00:00:00
i24mntp0yj32u17m	i24mntp0yize0thm	cmno7lsmc000al9bojnjzos6j	1	供应商: 深圳维特智能科技有限公司	2026-04-11 02:05:58.092	2024-11-22 00:00:00
i24mntp0yj4i48wz	i24mntp0yize0thm	imnokxeqs36o4m	1	\N	2026-04-11 02:05:58.093	2024-11-22 00:00:00
i24mntp0yj70365u	i24mntp0yize0thm	imnokxeqrm2n8d	1	SN: PTU2131440202	2026-04-11 02:05:58.096	2024-11-27 00:00:00
i24mntp0yj6l1okx	i24mntp0yize0thm	imnokxequ06w2d	2		2026-04-11 02:05:58.094	2024-11-22 00:00:00
i24mntp0yjq5h1pr	i24mntp0yjaom0vk	imnokxeqrm2n8d	1	SN: PTU2131440197 | 供应商: 智科特自制	2026-04-11 02:05:58.114	2024-10-31 00:00:00
i24mntp0yjr9qfq3	i24mntp0yjaom0vk	cmno7lsm20005l9bolfmbcjx0	1	供应商: 宁波米文动力科技有限公司	2026-04-11 02:05:58.115	2024-10-31 00:00:00
i24mntp0yjs7dgrb	i24mntp0yjaom0vk	cmno7lsnu0013l9borcgr05ou	1	SN: CL8A8420122 | 供应商: 奥比中光科技集团股份有限公司	2026-04-11 02:05:58.117	2024-11-04 00:00:00
i24mntp0yju29lrr	i24mntp0yjaom0vk	imnokxequ06w2d	1	\N	2026-04-11 02:05:58.118	2024-11-04 00:00:00
i24mntp0yjvyjf3w	i24mntp0yjaom0vk	imnokxeqs36o4m	1	SN: PAU014320152	2026-04-11 02:05:58.119	2024-11-06 00:00:00
i24mntp0yjwpa3re	i24mntp0yjaom0vk	cmno7lsn4000pl9bosvlchpy6	1	供应商: 松灵机器人（东莞）有限公司	2026-04-11 02:05:58.12	2024-11-07 00:00:00
i24mntp0yjy9q5ho	i24mntp0yjxssyc9	cmno7lsn2000ol9bohbcmal6u	1	供应商: 松灵机器人（东莞）有限公司	2026-04-11 02:05:58.123	2024-10-09 00:00:00
i24mntp0yjzoyg7j	i24mntp0yjxssyc9	imnokxeqrm2n8d	1	SN: PTU2131430175 | 供应商: 智科特自制	2026-04-11 02:05:58.124	2024-10-09 00:00:00
i24mntp0yk18ie3j	i24mntp0yk0udwy1	impmnogaopcac6jjr	2	供应商: 松灵机器人（东莞）有限公司	2026-04-11 02:05:58.126	2024-11-07 00:00:00
i24mntp0yk3cie7z	i24mntp0yk2a146z	cmno7lsn4000pl9bosvlchpy6	1	供应商: 松灵机器人（东莞）有限公司	2026-04-11 02:05:58.128	2024-10-23 00:00:00
i24mntp0yk4vpyz1	i24mntp0yk2a146z	i24mntp0yh87dkcb	1	供应商: 上海谱可图电子科技有限公司	2026-04-11 02:05:58.129	2024-10-23 00:00:00
i24mntp0yk6ajzar	i24mntp0yk528toa	imnokxeqmyxy4i	1	SN: BTHN822001PE	2026-04-11 02:05:58.13	\N
i24mntp0yk73coc2	i24mntp0yk528toa	impmnogaopmoeb6ww	1	供应商: 佛山市增广智能科技有限公司	2026-04-11 02:05:58.132	2024-11-07 00:00:00
i24mntp0yk8g8s2t	i24mntp0yk528toa	imnokxepyflcbx	1	\N	2026-04-11 02:05:58.133	\N
i24mntp0yka6bxph	i24mntp0yk9sez2g	cmno7lsn2000ol9bohbcmal6u	14	供应商: 松灵机器人（东莞）有限公司	2026-04-11 02:05:58.134	2024-09-26 00:00:00
i24mntp0ykb62l1g	i24mntp0yk9sez2g	cmno7lso6001bl9boescwigbc	14	供应商: Ouster	2026-04-11 02:05:58.136	2024-10-08 00:00:00
i24mntp0ykcyhcyi	i24mntp0yk9sez2g	cmno7lsnu0013l9borcgr05ou	14	供应商: 奥比中光科技集团股份有限公司	2026-04-11 02:05:58.137	2024-09-27 00:00:00
i24mntp0ykdwwapd	i24mntp0yk9sez2g	cmno7lsmc000al9bojnjzos6j	14	供应商: 深圳维特智能科技有限公司	2026-04-11 02:05:58.138	2024-09-27 00:00:00
i24mntp0ykefdiby	i24mntp0yk9sez2g	cmno7lsm20005l9bolfmbcjx0	14	供应商: 宁波米文动力科技有限公司	2026-04-11 02:05:58.139	2024-09-27 00:00:00
i24mntp0ykhzmpds	i24mntp0yk9sez2g	imnokxequ06w2d	1	\N	2026-04-11 02:05:58.142	2024-10-23 00:00:00
i24mntp0ykglv80t	i24mntp0yk9sez2g	imnokxeqs36o4m	28	供应商: 智科特自制 | SN: PAU014320138, PAU014320139, PAU014320140, PAU014320141, PAU014320142, PAU014320143, PAU014320144, PAU014320145, PAU014320146, PAU014320147, PAU014320148, PAU014320149, PAU014320150, PAU014320151 | 供应商: 智科特自制	2026-04-11 02:05:58.141	2024-09-05 00:00:00
i24mntp0ylc4r3o9	i24mntp0ylbbxhoc	cmno7lsn4000pl9bosvlchpy6	1	SN: SF110202040003004500139 | 供应商: 松灵机器人（东莞）有限公司	2026-04-11 02:05:58.173	2024-08-01 00:00:00
i24mntp0ykksmnyv	i24mntp0yk9sez2g	cmno7lsma0009l9bomznbhz93	2	供应商: 上海司南卫星导航技术股份有限公司	2026-04-11 02:05:58.145	2025-04-15 00:00:00
i24mntp0ykfhekwh	i24mntp0yk9sez2g	cmno7lsnp0010l9bo0mh71oi5	18	供应商: 深圳维特智能科技有限公司 | 供应商: 深圳维特智能科技有限公司-小武哥提采购	2026-04-11 02:05:58.14	2024-10-08 00:00:00
i24mntp0yknu6z46	i24mntp0ykmqcj9m	impmnogaopweyjhow	1	供应商: 深圳悟时创新科技有限公司	2026-04-11 02:05:58.147	2024-09-05 00:00:00
i24mntp0ykozhc8u	i24mntp0ykmqcj9m	i24mntp0ygp2m39t	1	供应商: 世纪合赢自动化设备（济南）有限公司	2026-04-11 02:05:58.148	2024-09-05 00:00:00
i24mntp0ykp59z23	i24mntp0ykmqcj9m	i24mntp0ygidge1f	1	供应商: 北京费斯孚尔自动化有限公司	2026-04-11 02:05:58.149	2024-09-05 00:00:00
i24mntp0ykqr40zw	i24mntp0ykmqcj9m	cmno7lsmm000gl9boqr380cze	1	供应商: 深圳市明晟瑞达电子科技有限公司	2026-04-11 02:05:58.15	2024-09-05 00:00:00
i24mntp0yl0qi06x	i24mntp0ykmqcj9m	imnokxeqrm2n8d	2	SN: PTU2131430172, PTU2131430162	2026-04-11 02:05:58.16	2024-09-03 00:00:00
i24mntp0yl41n5tj	i24mntp0yl3nrv40	cmno7lsn4000pl9bosvlchpy6	1	供应商: 松灵机器人（东莞）有限公司	2026-04-11 02:05:58.165	2024-07-11 00:00:00
i24mntp0yl86cikm	i24mntp0yl5t90hb	i24mntp0ygsf4h4z	1	供应商: 深圳市速腾聚创科技有限公司	2026-04-11 02:05:58.168	2024-08-13 00:00:00
i24mntp0yl97e3uq	i24mntp0yl5t90hb	i24mntp0ygxbwi2j	1	供应商: 北京环网讯达通信工程有限公司	2026-04-11 02:05:58.169	2024-07-15 00:00:00
i24mntp0ylbn2a9e	i24mntp0yl5t90hb	i24mntp0yh1690yy	1	\N	2026-04-11 02:05:58.171	\N
i24mntp0yldl46m5	i24mntp0ylbbxhoc	cmno7lsnu0013l9borcgr05ou	1	供应商: 奥比中光科技集团股份有限公司	2026-04-11 02:05:58.174	2024-08-01 00:00:00
i24mntp0ylfeamm0	i24mntp0ylbbxhoc	cmno7lslq0001l9bod42pef7i	1	\N	2026-04-11 02:05:58.175	2024-08-01 00:00:00
i24mntp0ylgjh7gg	i24mntp0ylbbxhoc	cmno7lsno000zl9bomw4svaz4	1	供应商: 湖南创乐博智能科技有限公司	2026-04-11 02:05:58.176	2024-08-01 00:00:00
i24mntp0ylhssftm	i24mntp0ylbbxhoc	cmno7lsmc000al9bojnjzos6j	1	供应商: 深圳维特智能科技有限公司	2026-04-11 02:05:58.178	2024-08-01 00:00:00
i24mntp0yli3x64m	i24mntp0ylbbxhoc	impmnogaoppb6arq7	1	供应商: 北京朝元时代科技有限公司	2026-04-11 02:05:58.179	2024-08-01 00:00:00
i24mntp0yljm2ru7	i24mntp0ylbbxhoc	impmnogaopbs3gp94	4	供应商: 松灵机器人（东莞）有限公司	2026-04-11 02:05:58.18	2024-08-02 00:00:00
i24mntp0ylksi668	i24mntp0ylbbxhoc	imnokxeqrm2n8d	1	SN: PTU2131430157	2026-04-11 02:05:58.181	2024-08-19 00:00:00
i24mntp0yllv02ga	i24mntp0ylbbxhoc	i24mntp0yhaqpt7r	1	供应商: 厦门辰晓科技有限公司	2026-04-11 02:05:58.182	2024-08-01 00:00:00
i24mntp0ylmw24ot	i24mntp0ylbbxhoc	imnokxequ06w2d	1	\N	2026-04-11 02:05:58.183	2024-08-30 00:00:00
i24mntp0ylqcw6o5	i24mntp0ylnla8dm	cmno7lsmm000gl9boqr380cze	2	供应商: 深圳市明晟瑞达电子科技有限公司	2026-04-11 02:05:58.187	2024-11-11 00:00:00
i24mntp0yloyo82g	i24mntp0ylnla8dm	cmno7lsnz0017l9bo1kygkacb	2	供应商: 上海义昂智能科技有限公司	2026-04-11 02:05:58.184	2024-09-25 00:00:00
i24mntp0ylvkmi2o	i24mntp0ylu504ds	i24mntp0ygz8cwa8	5	供应商: 维特智能	2026-04-11 02:05:58.191	2025-04-02 00:00:00
i24mntp0ylwrm4ff	i24mntp0ylu504ds	i24mntp0ygb0gvtp	1	\N	2026-04-11 02:05:58.192	\N
i24mntp0ylxawtwf	i24mntp0ylu504ds	imnokxeqo44xvb	4	\N	2026-04-11 02:05:58.193	2025-04-07 00:00:00
i24mntp0ylydyc0u	i24mntp0ylu504ds	i24mntp0yh5ma5bn	2	供应商: 深圳维特智能科技有限公司-从总款里面扣除	2026-04-11 02:05:58.194	2025-04-07 00:00:00
i24mntp0ylz12lmn	i24mntp0ylu504ds	impmnogaophm1qcnu	1	供应商: 深圳市速腾聚创科技有限公司	2026-04-11 02:05:58.196	2025-04-16 00:00:00
i24mntp0ym0rkpu0	i24mntp0ylu504ds	imnokxeq9j1y3s	1	供应商: 松灵机器人（东莞）有限公司	2026-04-11 02:05:58.197	2025-04-25 00:00:00
i24mntp0ym12kqfp	i24mntp0ylu504ds	cmno7lsnu0013l9borcgr05ou	1	\N	2026-04-11 02:05:58.198	2025-05-15 00:00:00
i24mntp0ym3e4929	i24mntp0ylu504ds	i24mntp0yh0ddodg	1	供应商: Gelsight	2026-04-11 02:05:58.2	2025-05-15 00:00:00
i24mntp0ym4f5nst	i24mntp0ylu504ds	i24mntp0ygwwqxhr	4	\N	2026-04-11 02:05:58.201	2025-05-21 00:00:00
i24mntp0ym7a168h	i24mntp0ym5mfsra	imnokxeq1ry05c	1	SN: WO573608-0 | 供应商: Kinova	2026-04-11 02:05:58.203	2024-07-09 00:00:00
i24mntp0ym8y149m	i24mntp0ym5mfsra	i24mntp0ygoxqtl7	1	供应商: Robotiq	2026-04-11 02:05:58.205	2024-08-08 00:00:00
i24mntp0ymc6sokm	i24mntp0ymb73pb6	cmno7lso00018l9bogfylqr5q	1	供应商: 松灵机器人（东莞）有限公司	2026-04-11 02:05:58.209	2024-07-10 00:00:00
i24mntp0ymfjenlc	i24mntp0ymb73pb6	i24mntp0yh1690yy	1	供应商: 河南驰诚电气股份有限公司	2026-04-11 02:05:58.211	2024-12-16 00:00:00
i24mntp0ymhgkp8p	i24mntp0ymgkjzmw	i24mntp0ygkqsplg	2	SN: WO572732-0, WO572733-0 | 供应商: Kinova	2026-04-11 02:05:58.214	2024-05-31 00:00:00
i24mntp0ymj2ylce	i24mntp0ymgkjzmw	cmno7lsmm000gl9boqr380cze	2	供应商: 深圳市明晟瑞达电子科技有限公司	2026-04-11 02:05:58.215	2024-07-02 00:00:00
i24mntp0ymktm6nm	i24mntp0ymgkjzmw	imnokxeqrm2n8d	1	SN: PTU2131430170 | 供应商: 智科特自制	2026-04-11 02:05:58.217	2024-07-31 00:00:00
i24mntp0ymnef3da	i24mntp0ymgkjzmw	imnokxeqmyxy4i	1	\N	2026-04-11 02:05:58.22	2024-10-12 00:00:00
i24mntp0ymrwenje	i24mntp0ymgkjzmw	imnokxequ06w2d	1	\N	2026-04-11 02:05:58.223	2024-09-02 00:00:00
i24mntp0ymti41i3	i24mntp0ymgkjzmw	imnokxeqwxtw00	1	\N	2026-04-11 02:05:58.226	2025-04-27 00:00:00
i24mntp0ymuc43pw	i24mntp0ymgkjzmw	impmnogaopa2uh4m0	1	SN: MA1001010000190055001616 | 供应商: 松灵机器人（东莞）有限公司	2026-04-11 02:05:58.227	2025-06-19 00:00:00
i24mntp0ymwd1b8l	i24mntp0ymv1kmgj	cmno7lsnz0017l9bo1kygkacb	1	供应商: 上海义昂智能科技有限公司	2026-04-11 02:05:58.229	2024-05-07 00:00:00
i24mntp0ymyy645y	i24mntp0ymxz9kdh	cmno7lsn2000ol9bohbcmal6u	2	供应商: 松灵机器人（东莞）有限公司	2026-04-11 02:05:58.231	2024-05-31 00:00:00
i24mntp0ymzqsdfl	i24mntp0ymxz9kdh	cmno7lslq0001l9bod42pef7i	2	供应商: Ouster	2026-04-11 02:05:58.232	\N
i24mntp0yn1wrbar	i24mntp0ymxz9kdh	cmno7lsnu0013l9borcgr05ou	2	供应商: 奥比中光科技集团股份有限公司	2026-04-11 02:05:58.233	2024-06-07 00:00:00
i24mntp0yn23u9zs	i24mntp0ymxz9kdh	imnokxeqrm2n8d	2	\N	2026-04-11 02:05:58.234	\N
i24mntp0yn3fgvj4	i24mntp0ymxz9kdh	cmno7lsmc000al9bojnjzos6j	2	供应商: 深圳维特智能科技有限公司	2026-04-11 02:05:58.236	2024-06-06 00:00:00
i24mntp0yn4cuf3r	i24mntp0ymxz9kdh	i24mntp0yhciqdta	2	\N	2026-04-11 02:05:58.237	2024-06-06 00:00:00
i24mntp0yn6t06ni	i24mntp0ymxz9kdh	imnokxequ06w2d	2	\N	2026-04-11 02:05:58.238	2024-06-14 00:00:00
i24mntp0yn7h9d49	i24mntp0ymxz9kdh	imnokxeqs36o4m	2	\N	2026-04-11 02:05:58.239	2024-06-14 00:00:00
i24mntp0yn9x5q2w	i24mntp0yn8kd68q	imnokxeqo44xvb	1	供应商: 湖南创乐博智能科技有限公司	2026-04-11 02:05:58.242	2024-04-15 00:00:00
i24mntp0ynf5ltgw	i24mntp0ynbam1po	i24mntp0yhboasr1	1	\N	2026-04-11 02:05:58.247	2024-03-28 00:00:00
i24mntp0yni7jy9f	i24mntp0ynhy6tsg	imnokxeq1ry05c	1	SN: WO568574-0 | 供应商: Kinova	2026-04-11 02:05:58.25	2024-04-07 00:00:00
i24mntp0ynkfcpvv	i24mntp0ynikojek	i24mntp0ygvcoovj	1	SN: DXA00218 | 供应商: Inivation	2026-04-11 02:05:58.253	\N
i24mntp0ynmyy5ua	i24mntp0ynikojek	impmnogaopbs3gp94	2	供应商: 松灵机器人（东莞）有限公司	2026-04-11 02:05:58.254	2024-02-29 00:00:00
i24mntp0ynn0h4yq	i24mntp0ynmnhzog	cmno7lsnk000wl9booh3ruamt	1	SN: C-48106 | 供应商: Robotiq	2026-04-11 02:05:58.256	2024-04-08 00:00:00
i24mntp0ynpu5y6u	i24mntp0ynmnhzog	cmno7lso00018l9bogfylqr5q	1	供应商: 松灵机器人（东莞）有限公司	2026-04-11 02:05:58.258	\N
i24mntp0yns2u13h	i24mntp0ynmnhzog	cmno7lsnz0017l9bo1kygkacb	1	供应商: 上海义昂智能科技有限公司	2026-04-11 02:05:58.26	2024-05-07 00:00:00
i24mntp0ynt2gvhv	i24mntp0ynmnhzog	cmno7lslq0001l9bod42pef7i	1	\N	2026-04-11 02:05:58.261	2024-07-08 00:00:00
i24mntp0ynuvm3nd	i24mntp0ynmnhzog	imnokxeqrm2n8d	1	\N	2026-04-11 02:05:58.262	2024-07-08 00:00:00
i24mntp0ynv0m208	i24mntp0ynmnhzog	cmno7lsmh000el9bo4ayqfi6r	1	\N	2026-04-11 02:05:58.263	2024-07-08 00:00:00
i24mntp0ynwa1rij	i24mntp0ynmnhzog	i24mntp0ygtv4hc6	1	供应商: 上海星秒光电科技有限公司	2026-04-11 02:05:58.265	2024-06-21 00:00:00
i24mntp0ynx75309	i24mntp0ynmnhzog	cmno7lsmm000gl9boqr380cze	1	供应商: 深圳市明晟瑞达电子科技有限公司	2026-04-11 02:05:58.266	2024-06-21 00:00:00
i24mntp0ynyqsgr5	i24mntp0ynmnhzog	imnokxeqs36o4m	1	SN: PAU014320137	2026-04-11 02:05:58.267	2024-07-19 00:00:00
i24mntp0ynzl29g6	i24mntp0ynmnhzog	i24mntp0ygykd3hm	1	\N	2026-04-11 02:05:58.268	2024-08-23 00:00:00
i24mntp0yo0chbl2	i24mntp0ynmnhzog	imnokxequ06w2d	1	\N	2026-04-11 02:05:58.269	2024-08-30 00:00:00
i24mntp0yo2c49hd	i24mntp0yo160ybi	i24mntp0ygm3baxk	3251321	SN: 3251321 | 供应商: 库卡机器人（上海）有限公司	2026-04-11 02:05:58.27	2024-05-10 00:00:00
i24mntp0yo3dlq66	i24mntp0yo160ybi	i24mntp0yhaq3h21	1	供应商: 思腾合力(天津) 科技有限公司	2026-04-11 02:05:58.271	2025-04-23 00:00:00
i24mntp0yo6oxwz8	i24mntp0yo3fx1pw	cmno7lsnz0017l9bo1kygkacb	1	供应商: 上海义昂智能科技有限公司	2026-04-11 02:05:58.274	2024-05-07 00:00:00
i24mntp0yo87uqta	i24mntp0yo3fx1pw	imnokxeqrm2n8d	2	SN: PTU2131430166, PTU2131430160	2026-04-11 02:05:58.276	2024-05-22 00:00:00
i24mntp0yoam4nx4	i24mntp0yo3fx1pw	i24mntp0yh0ex5ak	1	供应商: 北京夏姆科技有限公司	2026-04-11 02:05:58.278	2024-02-28 00:00:00
i24mntp0yobtrexe	i24mntp0yo3fx1pw	i24mntp0ygdofn9w	1	供应商: 苏州宽田自动化技术有限公司	2026-04-11 02:05:58.281	2024-02-26 00:00:00
i24mntp0yoe017ns	i24mntp0yoejfk5x	cmno7lsn4000pl9bosvlchpy6	1	供应商: 松灵机器人（东莞）有限公司	2026-04-11 02:05:58.283	2024-01-03 00:00:00
i24mntp0yofauwt5	i24mntp0yoejfk5x	cmno7lsmc000al9bojnjzos6j	1	供应商: 深圳维特智能科技有限公司	2026-04-11 02:05:58.284	2024-01-03 00:00:00
i24mntp0yogb0umo	i24mntp0yoejfk5x	cmno7lsnq0011l9boqj9wgas8	1	供应商: 深圳维特智能科技有限公司	2026-04-11 02:05:58.285	2024-01-03 00:00:00
i24mntp0yohjidz0	i24mntp0yoejfk5x	cmno7lslq0001l9bod42pef7i	1	\N	2026-04-11 02:05:58.286	\N
i24mntp0yojwk38w	i24mntp0yoejfk5x	imnokxeqrm2n8d	1	\N	2026-04-11 02:05:58.288	\N
i24mntp0yokupagd	i24mntp0yoejfk5x	cmno7lsmh000el9bo4ayqfi6r	1	\N	2026-04-11 02:05:58.288	2024-01-03 00:00:00
i24mntp0yolk6z7d	i24mntp0yoejfk5x	cmno7lsnu0013l9borcgr05ou	1	供应商: 奥比中光科技集团股份有限公司	2026-04-11 02:05:58.289	2025-03-21 00:00:00
i23mntpx7nmsths9	i23mntpx7nhoh9ut	i23mntpx7lr34pxc	1	供应商: 智科特自制	2026-04-11 02:31:02.913	2023-11-16 00:00:00
i23mntpx7nr99v1v	i23mntpx7nps5d4e	imnokxepu162z8	2	SN: ERS2351006, ERS2351007 | 供应商: 智科特自制	2026-04-11 02:31:02.918	2023-12-13 00:00:00
i23mntpx7nvndvej	i23mntpx7nt5lp4y	cmno7lsn4000pl9bosvlchpy6	1	供应商: 松灵机器人（东莞）有限公司	2026-04-11 02:31:02.922	2024-03-07 00:00:00
i23mntpx7nx4dtn7	i23mntpx7nt5lp4y	cmno7lsmh000el9bo4ayqfi6r	1	\N	2026-04-11 02:31:02.924	2024-03-06 00:00:00
i23mntpx7nzgrcu3	i23mntpx7nt5lp4y	cmno7lsmc000al9bojnjzos6j	1	供应商: 深圳维特智能科技有限公司	2026-04-11 02:31:02.926	2024-03-06 00:00:00
i23mntpx7o0adk0g	i23mntpx7nt5lp4y	imnokxeqrm2n8d	1	供应商: 智科特自制	2026-04-11 02:31:02.927	2024-03-13 00:00:00
i23mntpx7o213xgt	i23mntpx7nt5lp4y	imnokxeqs36o4m	1	供应商: 智科特自制	2026-04-11 02:31:02.929	2024-03-13 00:00:00
i23mntpx7o3vqlri	i23mntpx7nt5lp4y	i24mntp0yhciqdta	1	\N	2026-04-11 02:31:02.93	2024-03-06 00:00:00
i23mntpx7o4uigb3	i23mntpx7nt5lp4y	imnokxequ06w2d	1	\N	2026-04-11 02:31:02.931	2024-03-19 00:00:00
i23mntpx7o6w5frt	i23mntpx7o5j303c	imnokxeqs36o4m	1	SN: PAU014320135 | 供应商: 自研产品	2026-04-11 02:31:02.933	2024-03-04 00:00:00
i23mntpx7o8vcqqr	i23mntpx7o7y9m3p	imnokxepu162z8	1	供应商: 智科特自制	2026-04-11 02:31:02.935	\N
i23mntpx7oa3fpll	i23mntpx7o94w6uc	imnokxeq1ry05c	2	SN: WO565316-0, WO565344-0 | 供应商: Kinova（FRICH)	2026-04-11 02:31:02.936	2023-11-22 00:00:00
i23mntpx7obv6amz	i23mntpx7oa9ui3v	i23mntpx7luy5dts	1	\N	2026-04-11 02:31:02.938	\N
i23mntpx7oce3zcx	i23mntpx7oa9ui3v	cmno7lso40019l9bofznh2d1c	1	SN: RB110302040007083500005 | 供应商: 松灵机器人（东莞）有限公司	2026-04-11 02:31:02.942	2023-11-22 00:00:00
i23mntpx7ogvu1hh	i23mntpx7oa9ui3v	cmno7lslq0001l9bod42pef7i	1	\N	2026-04-11 02:31:02.943	\N
i23mntpx7oi0qnn9	i23mntpx7oa9ui3v	cmno7lsmh000el9bo4ayqfi6r	1	\N	2026-04-11 02:31:02.944	\N
i23mntpx7ojiiaf7	i23mntpx7oa9ui3v	cmno7lsm20005l9bolfmbcjx0	1	供应商: 无锡盈创泰克科技有限公司	2026-04-11 02:31:02.945	2023-11-22 00:00:00
i23mntpx7oktdtt4	i23mntpx7oa9ui3v	imnokxeqs36o4m	1	供应商: 智科特	2026-04-11 02:31:02.947	\N
i23mntpx7ol5gwsi	i23mntpx7oa9ui3v	i23mntpx7n22w438	1	供应商: 广东顺德华焱电子科技有限公司	2026-04-11 02:31:02.948	2023-11-17 00:00:00
i23mntpx7omw4fzm	i23mntpx7oa9ui3v	imnokxequ06w2d	1	\N	2026-04-11 02:31:02.948	2024-01-15 00:00:00
i23mntpx7on1qwlw	i23mntpx7oa9ui3v	imnokxeqrm2n8d	1	供应商: 智科特自制	2026-04-11 02:31:02.95	2024-01-15 00:00:00
i23mntpx7oou8y1e	i23mntpx7oa9ui3v	cmno7lsmc000al9bojnjzos6j	1	供应商: 深圳维特智能科技有限公司	2026-04-11 02:31:02.951	\N
i23mntpx7ot5l4bv	i23mntpx7oskz938	i23mntpx7lgzc0t6	1	供应商: 松灵机器人（东莞）有限公司	2026-04-11 02:31:02.956	2024-01-02 00:00:00
i23mntpx7ouxxxls	i23mntpx7oskz938	imnokxeprowx8b	2	\N	2026-04-11 02:31:02.957	\N
i23mntpx7ovjg563	i23mntpx7oskz938	imnokxeqo44xvb	16	\N	2026-04-11 02:31:02.958	\N
i23mntpx7owg40nf	i23mntpx7oskz938	impmnogaophl2ltly	2	供应商: 合肥启何科技有限公司	2026-04-11 02:31:02.959	\N
i23mntpx7oxzmp5c	i23mntpx7oskz938	cmno7lsmm000gl9boqr380cze	2	\N	2026-04-11 02:31:02.96	\N
i23mntpx7oy3aoqt	i23mntpx7oskz938	cmno7lsmc000al9bojnjzos6j	2	供应商: 维特智能	2026-04-11 02:31:02.96	\N
i23mntpx7p06s87a	i23mntpx7ozmmj6a	imnokxepu162z8	1	\N	2026-04-11 02:31:02.963	\N
i23mntpx7p16zbxh	i23mntpx7p1k1omq	i23mntpx7n3c8iqj	1	供应商: 小武2023.10月报销	2026-04-11 02:31:02.964	\N
i23mntpx7p239rya	i23mntpx7p1k1omq	impmnogaopt9yd3j1	31	供应商: 深圳空循环科技有限公司	2026-04-11 02:31:02.965	2023-11-22 00:00:00
i23mntpx7p8safvy	i23mntpx7p7qafzk	i23mntpx7lt7xkpn	3	供应商: 杭州宇树科技有限公司	2026-04-11 02:31:02.971	2023-10-19 00:00:00
i23mntpx7p9u4c1j	i23mntpx7p7qafzk	i24mntp0yh0ddodg	2	供应商: Gelsight	2026-04-11 02:31:02.972	\N
i23mntpx7pbrivgf	i23mntpx7pa0w335	imnokxeq7w2dxc	1	供应商: Robotiq	2026-04-11 02:31:02.974	2023-09-22 00:00:00
i23mntpx7pdlmbmd	i23mntpx7pc196pl	i24mntp0ygb0gvtp	1	供应商: Clearpath	2026-04-11 02:31:02.976	\N
i23mntpx7pew8lfk	i23mntpx7pc196pl	i23mntpx7n0e9p7z	1	供应商: Clearpath	2026-04-11 02:31:02.977	\N
i23mntpx7pf4jvtm	i23mntpx7pc196pl	imnokxeqrm2n8d	1	供应商: 智科特自制	2026-04-11 02:31:02.978	\N
i23mntpx7pgr7051	i23mntpx7pc196pl	imnokxeqs36o4m	1	供应商: 智科特自制	2026-04-11 02:31:02.979	\N
i23mntpx7phyl8de	i23mntpx7pc196pl	imnokxeqmyxy4i	1	供应商: 深圳会疗科技有限公司	2026-04-11 02:31:02.98	2023-10-12 00:00:00
i23mntpx7piin40x	i23mntpx7pc196pl	cmno7lsmc000al9bojnjzos6j	1	供应商: 深圳维特智能科技有限公司	2026-04-11 02:31:02.981	2023-10-12 00:00:00
i23mntpx7pjz490a	i23mntpx7pc196pl	cmno7lsmh000el9bo4ayqfi6r	1	供应商: 中天晨拓	2026-04-11 02:31:02.982	2023-10-12 00:00:00
i23mntpx7pk1n3qa	i23mntpx7pc196pl	cmno7lsnw0014l9boc28r5i9z	1	供应商: 奥比中光	2026-04-11 02:31:02.983	2023-10-13 00:00:00
i23mntpx7plpz3b3	i23mntpx7pc196pl	imnokxequ06w2d	1	\N	2026-04-11 02:31:02.984	\N
i23mntpx7po5f53p	i23mntpx7pnhdyw5	i24mntp0ygp2m39t	1	供应商: 山东森诺自动化有限公司	2026-04-11 02:31:02.987	2023-09-18 00:00:00
i23mntpx7pqfo87b	i23mntpx7ppj3vfg	cmno7lsnz0017l9bo1kygkacb	2	供应商: 上海义昂智能科技有限公司	2026-04-11 02:31:02.989	2023-10-30 00:00:00
i23mntpx7ps6rwt4	i23mntpx7pross4v	cmno7lsmm000gl9boqr380cze	1	供应商: 中天晨拓	2026-04-11 02:31:02.991	2023-10-12 00:00:00
i23mntpx7pu0z4ih	i23mntpx7ptj07dx	cmno7lsmm000gl9boqr380cze	1	供应商: 中天晨拓	2026-04-11 02:31:02.992	2023-10-11 00:00:00
i23mntpx7pwncoyh	i23mntpx7pvdjzds	imnokxepu162z8	3	\N	2026-04-11 02:31:02.995	\N
i23mntpx7px09ixo	i23mntpx7pvdjzds	i23mntpx7mpxgll2	3	供应商: 南京派驰电子科技有限公司	2026-04-11 02:31:02.996	2023-05-26 00:00:00
i23mntpx7pyoucyj	i23mntpx7pvdjzds	i23mntpx7mkdpyg4	3	供应商: 合肥启何科技有限公司	2026-04-11 02:31:02.997	2023-05-26 00:00:00
i23mntpx7pzgparo	i23mntpx7pvdjzds	imnokxeprowx8b	3	供应商: PRONIN	2026-04-11 02:31:02.998	2023-05-26 00:00:00
i23mntpx7q1d10fw	i23mntpx7pvdjzds	i23mntpx7mut3hd1	3	\N	2026-04-11 02:31:02.999	2023-05-26 00:00:00
i23mntpx7q1j20ii	i23mntpx7pvdjzds	i23mntpx7m6fv0au	1	供应商: Robotiq	2026-04-11 02:31:03	2023-10-09 00:00:00
i23mntpx7q3s39b7	i23mntpx7pvdjzds	i23mntpx7mluzdt3	1	供应商: 深圳市镭神智能系统有限公司	2026-04-11 02:31:03.002	2023-09-25 00:00:00
i23mntpx7q5f6cdn	i23mntpx7q4i6v1d	cmno7lsn2000ol9bohbcmal6u	1	供应商: 松灵机器人（东莞）有限公司	2026-04-11 02:31:03.004	2023-10-09 00:00:00
i23mntpx7q6q1cot	i23mntpx7q4i6v1d	cmno7lsmc000al9bojnjzos6j	1	供应商: 深圳维特智能科技有限公司	2026-04-11 02:31:03.005	2023-10-09 00:00:00
i23mntpx7q7rnidl	i23mntpx7q4i6v1d	cmno7lsma0009l9bomznbhz93	1	供应商: 上海司南卫星导航技术股份有限公司	2026-04-11 02:31:03.006	2023-10-10 00:00:00
i23mntpx7q8z000h	i23mntpx7q4i6v1d	cmno7lslq0001l9bod42pef7i	1	\N	2026-04-11 02:31:03.007	2023-10-10 00:00:00
i23mntpx7qal6cqo	i23mntpx7q4i6v1d	cmno7lsmh000el9bo4ayqfi6r	1	\N	2026-04-11 02:31:03.008	2023-10-10 00:00:00
i23mntpx7qchhb0w	i23mntpx7q4i6v1d	imnokxeqrm2n8d	1	供应商: 智科特自制	2026-04-11 02:31:03.011	2023-10-10 00:00:00
i23mntpx7qd2kkob	i23mntpx7q4i6v1d	imnokxequ06w2d	1	\N	2026-04-11 02:31:03.012	2023-10-10 00:00:00
i23mntpx7qflcoaz	i23mntpx7q4i6v1d	imnokxeqs36o4m	1	供应商: 智科特自制	2026-04-11 02:31:03.013	2023-10-10 00:00:00
i23mntpx7qgc70jh	i23mntpx7qf44gxx	imnokxeq0ldk4e	1	供应商: 北京费斯孚尔自动化有限公司	2026-04-11 02:31:03.015	2023-08-29 00:00:00
i23mntpx7qh4lcfk	i23mntpx7qf44gxx	imnokxeqrm2n8d	1	\N	2026-04-11 02:31:03.016	\N
i23mntpx7qjl9cu0	i23mntpx7qiwg3ic	i23mntpx7m5rursb	1	供应商: Kinova	2026-04-11 02:31:03.018	2023-06-29 00:00:00
i23mntpx7qmhp62l	i23mntpx7qlemioe	i23mntpx7lvixpc4	1	供应商: 上海非夕机器人科技有限公司	2026-04-11 02:31:03.021	2023-07-19 00:00:00
i23mntpx7qn8npjg	i23mntpx7qlemioe	i23mntpx7m6fv0au	1	供应商: Robotiq	2026-04-11 02:31:03.022	2023-09-22 00:00:00
i23mntpx7qoseigq	i23mntpx7qlemioe	i23mntpx7mct865l	2	供应商: 慧灵科技（深圳）有限公司	2026-04-11 02:31:03.023	2024-04-19 00:00:00
i23mntpx7qpjh10m	i23mntpx7qlemioe	impmnogaopmoeb6ww	3	供应商: 佛山增广智能科技有限公司	2026-04-11 02:31:03.024	2024-04-19 00:00:00
i23mntpx7qqxua8j	i23mntpx7qlemioe	i23mntpx7mi4p4ha	1	供应商: 深圳市迈特斯自动化设备有限公司	2026-04-11 02:31:03.025	2024-05-09 00:00:00
i23mntpx7sgaifsy	i23mntpx7sfghspz	cmno7lsmn000hl9bozucduj13	2	供应商: 中天晨拓科技(北京)有限公司	2026-04-11 02:31:03.087	2023-02-17 00:00:00
i23mntpx7qu5rwxl	i23mntpx7qt2pui3	i23mntpx7luy5dts	5	供应商: 南京矽景自动化有限公司 | 供应商: 慧灵科技（深圳）有限公司	2026-04-11 02:31:03.029	2023-06-16 00:00:00
i23mntpx7qygsx17	i23mntpx7qt2pui3	cmno7lsm00004l9bo8pq7n6jo	1	供应商: ouster	2026-04-11 02:31:03.033	\N
i23mntpx7qz5yj8v	i23mntpx7qt2pui3	i23mntpx7mplrq5j	2	供应商: 苏州迈洛智能系统有限公司	2026-04-11 02:31:03.033	\N
i23mntpx7r0wainm	i23mntpx7qt2pui3	cmno7lsmh000el9bo4ayqfi6r	2	供应商: 微软官网	2026-04-11 02:31:03.034	2023-06-15 00:00:00
i23mntpx7r1ewfpg	i23mntpx7qt2pui3	impmnogaopdqlxvou	1	SN: BUK-DLOS-230601 | 供应商: 松灵机器人（东莞）有限公司	2026-04-11 02:31:03.035	2023-06-16 00:00:00
i23mntpx7r2ddx25	i23mntpx7r1kjxae	i23mntpx7luy5dts	1	供应商: 南京矽景自动化有限公司	2026-04-11 02:31:03.037	2023-12-25 00:00:00
i23mntpx7r4ji51e	i23mntpx7r1kjxae	i23mntpx7mektn3h	1	供应商: Robotiq	2026-04-11 02:31:03.039	2023-06-07 00:00:00
i23mntpx7r6ctl19	i23mntpx7r5ecyye	imnokxepu162z8	1	SN: RCI3099J22N100442 | 供应商: Clearpath	2026-04-11 02:31:03.04	\N
i23mntpx7r7b4e04	i23mntpx7r69rd93	i23mntpx7m82q9nd	1	供应商: Robotiq	2026-04-11 02:31:03.042	\N
i23mntpx7r8x2v43	i23mntpx7r69rd93	i23mntpx7mgrlgpw	2	供应商: gelsight	2026-04-11 02:31:03.043	\N
i23mntpx7r9sl9hz	i23mntpx7r69rd93	i24mntp0yh0ddodg	2	供应商: gelsight	2026-04-11 02:31:03.044	\N
i23mntpx7raj5wv6	i23mntpx7r9r70km	cmno7lsn2000ol9bohbcmal6u	1	供应商: 松灵机器人（东莞）有限公司	2026-04-11 02:31:03.045	2023-07-10 00:00:00
i23mntpx7rbg2mm8	i23mntpx7r9r70km	cmno7lsma0009l9bomznbhz93	1	供应商: 上海司南卫星导航技术股份有限公司	2026-04-11 02:31:03.046	2023-07-13 00:00:00
i23mntpx7rd7snno	i23mntpx7rcgkmmt	impmnogaopnsigtqn	9	供应商: Tossen Robotics LLC.	2026-04-11 02:31:03.048	2023-08-02 00:00:00
i23mntpx7reoxuy7	i23mntpx7rcgkmmt	imnokxeprowx8b	9	供应商: PRONIN ENTERPRISES PTY LTD	2026-04-11 02:31:03.049	2023-08-02 00:00:00
i23mntpx7rfok83q	i23mntpx7rcgkmmt	impmnogaophl2ltly	9	供应商: 合肥启何科技有限公司	2026-04-11 02:31:03.05	\N
i23mntpx7rgolvf8	i23mntpx7rcgkmmt	cmno7lsmm000gl9boqr380cze	9	供应商: 中天晨拓（北京）科技有限公司	2026-04-11 02:31:03.051	\N
i23mntpx7rhknolk	i23mntpx7rcgkmmt	cmno7lsmc000al9bojnjzos6j	9	供应商: 深圳维特智能科技有限公司	2026-04-11 02:31:03.052	\N
i23mntpx7riamjsv	i23mntpx7rcgkmmt	imnokxeqs36o4m	9	供应商: 智科特自制	2026-04-11 02:31:03.053	\N
i23mntpx7rjd32xp	i23mntpx7rcgkmmt	imnokxeqrm2n8d	9	供应商: 智科特自制	2026-04-11 02:31:03.054	\N
i23mntpx7rli7saw	i23mntpx7rkawai3	imnokxequ06w2d	9	\N	2026-04-11 02:31:03.055	\N
i23mntpx7rmnil9i	i23mntpx7rl0p4ua	i23mntpx7m3akiij	1	供应商: Kinova	2026-04-11 02:31:03.057	2023-01-11 00:00:00
i23mntpx7rock4nj	i23mntpx7rnrukid	i23mntpx7mgrlgpw	2	供应商: gelsight	2026-04-11 02:31:03.059	2022-11-03 00:00:00
i23mntpx7rqdvlw3	i23mntpx7rp72amn	cmno7lslq0001l9bod42pef7i	1	供应商: Ouster	2026-04-11 02:31:03.06	\N
i23mntpx7rsauhu8	i23mntpx7rq4gxhh	i23mntpx7n1azd94	1	供应商: 合创生物工程（深圳）有限公司	2026-04-11 02:31:03.063	2023-04-14 00:00:00
i23mntpx7rvyxodj	i23mntpx7ruvo1bi	i23mntpx7mektn3h	1	供应商: Robotiq	2026-04-11 02:31:03.065	\N
i23mntpx7rw49xo0	i23mntpx7ruvo1bi	cmno7lsmm000gl9boqr380cze	1	\N	2026-04-11 02:31:03.066	\N
i23mntpx7rxntnfx	i23mntpx7rwup079	i23mntpx7lq0kab1	1	供应商: Clearpath	2026-04-11 02:31:03.068	\N
i23mntpx7s0por04	i23mntpx7rzytaio	impmnogaopdqlxvou	1	供应商: 松灵机器人（东莞）有限公司	2026-04-11 02:31:03.071	\N
i23mntpx7s198786	i23mntpx7rzytaio	cmno7lsmm000gl9boqr380cze	3	供应商: 中天晨拓（北京）科技有限公司	2026-04-11 02:31:03.072	\N
i23mntpx7s23i79g	i23mntpx7rzytaio	cmno7lslq0001l9bod42pef7i	1	供应商: Ouster-现货	2026-04-11 02:31:03.073	\N
i23mntpx7s36quh9	i23mntpx7rzytaio	i23mntpx7mqr6u6j	2	供应商: 中天晨拓（北京）科技有限公司	2026-04-11 02:31:03.074	\N
i23mntpx7s4xwfta	i23mntpx7rzytaio	imnokxeqs36o4m	1	供应商: 智科特自制	2026-04-11 02:31:03.075	\N
i23mntpx7s5c0yad	i23mntpx7rzytaio	imnokxeqrm2n8d	1	供应商: 智科特自制	2026-04-11 02:31:03.076	\N
i23mntpx7s6mzlxc	i23mntpx7rzytaio	cmno7lsmh000el9bo4ayqfi6r	1	供应商: 微软商城	2026-04-11 02:31:03.077	\N
i23mntpx7s7nlme6	i23mntpx7rzytaio	cmno7lsl40000l9botbxpqrbz	1	供应商: 深圳维特智能科技有限公司	2026-04-11 02:31:03.078	\N
i23mntpx7s9solsx	i23mntpx7s8rpo4h	cmno7lsnn000yl9bo2ekhtzwe	1	\N	2026-04-11 02:31:03.08	2023-05-06 00:00:00
i23mntpx7sb44pp7	i23mntpx7s8rpo4h	cmno7lslq0001l9bod42pef7i	1	供应商: Ouster-现货	2026-04-11 02:31:03.082	\N
i23mntpx7sc5yxyz	i23mntpx7s8rpo4h	imnokxeqs36o4m	1	\N	2026-04-11 02:31:03.082	\N
i23mntpx7setnoeb	i23mntpx7sdpjh5q	cmno7lsm20005l9bolfmbcjx0	1	供应商: 无锡盈创泰克科技有限公司	2026-04-11 02:31:03.085	2023-04-11 00:00:00
i23mntpx7simdjs7	i23mntpx7sfghspz	cmno7lsm20005l9bolfmbcjx0	2	供应商: 无锡盈创泰克科技有限公司	2026-04-11 02:31:03.089	2023-02-17 00:00:00
i23mntpx7skec49r	i23mntpx7sfghspz	cmno7lsma0009l9bomznbhz93	2	供应商: 上海司南卫星导航技术股份有限公司	2026-04-11 02:31:03.091	2023-02-15 00:00:00
i23mntpx7sox73ig	i23mntpx7sn8xldu	i23mntpx7lvixpc4	1	供应商: 上海非夕机器人科技有限公司	2026-04-11 02:31:03.095	2023-03-02 00:00:00
i23mntpx7sqmkyea	i23mntpx7spjp1m3	cmno7lsn2000ol9bohbcmal6u	1	供应商: 松灵机器人（东莞）有限公司	2026-04-11 02:31:03.097	2023-03-03 00:00:00
i23mntpx7ssl83f2	i23mntpx7spjp1m3	cmno7lsm00004l9bo8pq7n6jo	1	供应商: Ouster	2026-04-11 02:31:03.098	2023-03-20 00:00:00
i23mntpx7stp45y5	i23mntpx7spjp1m3	cmno7lsmm000gl9boqr380cze	1	供应商: 成都铂升科技有限公司(是高采购）	2026-04-11 02:31:03.099	2023-02-22 00:00:00
i23mntpx7su6p4ko	i23mntpx7spjp1m3	cmno7lsm20005l9bolfmbcjx0	1	供应商: 无锡盈创泰克科技有限公司	2026-04-11 02:31:03.101	2023-02-06 00:00:00
\.


--
-- Data for Name: project_phase_documents; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.project_phase_documents (id, project_id, phase, title, docmost_url, external_url, description, sort_order, created_at, updated_at, doc_type, file_name, file_size, file_url) FROM stdin;
\.


--
-- Data for Name: project_software; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.project_software (id, project_id, software_id, software_version_id, notes, created_at) FROM stdin;
\.


--
-- Data for Name: projects; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.projects (id, project_number, name, description, status, client_name, engineer, start_date, end_date, created_at, updated_at, current_phase, sort_order) FROM stdin;
impmnofhcfeg1ij4n	IQR-9624	北京信息科技大学	\N	ACTIVE	北京信息科技大学	杨飞潺	2025-11-10 00:00:00	\N	2026-04-07 09:39:55.553	2026-04-12 09:19:21.372	\N	0
i24mntp0yk9sez2g	IQR-9459	西安电子科技大学14台上装	\N	ACTIVE	西安电子科技大学	杨飞潺	2024-10-08 00:00:00	2024-10-20 00:00:00	2026-04-11 02:05:58.133	2026-04-12 09:19:21.372	\N	0
i23mntpx7qlemioe	IQR-9371	军事科学院 防化研究院（郑老师）	\N	ACTIVE	军事科学院 防化研究院	杨飞潺	2023-07-06 00:00:00	2023-07-20 00:00:00	2026-04-11 02:31:03.02	2026-04-12 09:19:21.372	\N	0
impmnofhciesfbvli	IQR-9614-2	南方科技大学-设备费（智科特）	\N	ACTIVE	南方科技大学	杨飞潺	2025-09-23 00:00:00	\N	2026-04-07 09:39:55.661	2026-04-12 09:19:21.372	\N	0
impmnofhchdjtejmd	IQR-9614-3	南方科技大学-TB4（北京具身）	\N	COMPLETED	南方科技大学	杨飞潺	2025-10-23 00:00:00	2025-11-03 00:00:00	2026-04-07 09:39:55.624	2026-04-13 02:57:08.318	\N	0
impmnofhccinujxih	IQR-9655	中科院自动化所-Bunker pro 履带式	\N	COMPLETED	中国科学院自动化研究所	公司	2025-12-23 00:00:00	\N	2026-04-07 09:39:55.454	2026-04-11 02:56:14.188	\N	0
impmnofhceaqlxa75	IQR-9650	中科院自动化研究所-智能机器人共性算法框架材料费	\N	COMPLETED	中国科学院自动化研究所	杨飞潺	2025-12-19 00:00:00	\N	2026-04-07 09:39:55.512	2026-04-11 02:56:14.188	\N	0
impmnofhcexfpwc51	IQR-9644	中国农业科学院农业信息研究所东-Ranger mini材料费	\N	COMPLETED	中国农业科学院农业信息研究所	公司	2025-12-01 00:00:00	\N	2026-04-07 09:39:55.536	2026-04-11 02:56:14.188	\N	0
impmnofhceyhszxkh	IQR-9631	军事科学院防化研究院-boost'（未计入2025年统计）	\N	COMPLETED	军事科学院防化研究院	杨飞潺	2025-12-01 00:00:00	\N	2026-04-07 09:39:55.537	2026-04-11 02:56:14.188	\N	0
impmnofhcfy8uq538	IQR-9623	西安工业大学-Hunter2.0	\N	COMPLETED	西安工业大学	刘星雨	2025-11-10 00:00:00	\N	2026-04-07 09:39:55.573	2026-04-11 02:56:14.188	\N	0
impmnofhcgbxefivd	IQR-9622	辰安科技-上装	\N	COMPLETED	北京辰安科技股份有限公司	刘星雨	2025-10-15 00:00:00	2025-10-30 00:00:00	2026-04-07 09:39:55.585	2026-04-11 02:56:14.188	\N	0
impmnofhch4m3whk8	IQR-9621	北京唯实具身智能研究院-ranger mini3.0	\N	COMPLETED	北京唯实具身智能研究院	公司	2025-09-24 00:00:00	2025-10-10 00:00:00	2026-04-07 09:39:55.615	2026-04-11 02:56:14.188	\N	0
impmnofhciktx34fz	IQR-9612	河北捷配科技-TB4	\N	COMPLETED	河北捷配科技有限公司	刘星雨	2025-08-29 00:00:00	2025-09-02 00:00:00	2026-04-07 09:39:55.667	2026-04-11 02:56:14.188	\N	0
impmnofhcio1lptsc	IQR-9596	清华大学-ranger mini3.0	\N	COMPLETED	清华大学	公司	2025-07-11 00:00:00	2025-07-24 00:00:00	2026-04-07 09:39:55.67	2026-04-11 02:56:14.188	\N	0
impmnofhcir383j60	IQR-9588	北京理工大学材料费-Scout mini & Piper	\N	COMPLETED	北京理工大学	公司	2025-06-23 00:00:00	2025-06-23 00:00:00	2026-04-07 09:39:55.674	2026-04-11 02:56:14.188	\N	0
impmnofhciz2r126a	IQR-9583	西安电子科技大学-移动机器人及传感器模组现场测试	\N	COMPLETED	西安电子科技大学	杨飞潺	2025-06-17 00:00:00	\N	2026-04-07 09:39:55.681	2026-04-11 02:56:14.188	\N	0
impmnofhcj6g0eqbd	IQR-9582	西北工业大学-柔顺协作装配机器人及配套系统耗材	\N	COMPLETED	西北工业大学	杨飞潺	2025-06-19 00:00:00	\N	2026-04-07 09:39:55.689	2026-04-11 02:56:14.188	\N	0
impmnofhcjarflyfk	IQR-9570	深圳技术大学（傲冠）	\N	COMPLETED	深圳市傲冠软件股份有限公司	刘星雨	2025-05-26 00:00:00	2025-06-20 00:00:00	2026-04-07 09:39:55.692	2026-04-11 02:56:14.188	\N	0
impmnofhcjxtb79gh	IQR-9548	法洛思科技（深圳）有限公司	\N	COMPLETED	法洛思科技（深圳）有限公司	公司	2025-04-04 00:00:00	\N	2026-04-07 09:39:55.715	2026-04-11 02:56:14.188	\N	0
impmnofhcjxjd422a	IQR-9546-1	重庆大学 医检项目（173项目）	\N	COMPLETED	重庆大学	公司	2025-03-31 00:00:00	\N	2026-04-07 09:39:55.716	2026-04-11 02:56:14.188	\N	0
proj_sales_2026	IQR-2026-销售支持	2026 销售支持	\N	ACTIVE	\N	\N	2026-01-01 00:00:00	\N	2026-04-12 09:26:23.023	2026-04-12 09:26:23.023	\N	0
proj_aftersales_2026	IQR-2026-售后支持	2026 售后支持	\N	ACTIVE	\N	\N	2026-01-01 00:00:00	\N	2026-04-12 09:26:23.023	2026-04-12 09:26:23.023	\N	0
proj_rd_powder	IQR-2026-研发-自动加粉	研发项目-自动加粉	\N	ACTIVE	\N	\N	2026-01-01 00:00:00	\N	2026-04-12 09:26:23.023	2026-04-12 09:26:23.023	\N	0
proj_rd_upper	IQR-2026-研发-上装	研发项目-上装	\N	ACTIVE	\N	\N	2026-01-01 00:00:00	\N	2026-04-12 09:26:23.023	2026-04-12 09:26:23.023	\N	0
proj_rd_software	IQR-2026-研发-软件规划	研发项目-软件规划	\N	ACTIVE	\N	\N	2026-01-01 00:00:00	\N	2026-04-12 09:26:23.023	2026-04-12 09:26:23.023	\N	0
impmnofhclru3fwh7	IQR-9528	北航杭州研究院 睿尔曼	\N	ACTIVE	睿尔曼智能科技（北京）有限公司	刘星雨	2025-10-29 00:00:00	\N	2026-04-07 09:39:55.781	2026-04-12 09:19:21.372	\N	0
impmnofhcding7aab	IQR-9651	中科院物理所-Booster Moma	\N	ACTIVE	中科院物理所	刘星雨	2025-01-01 00:00:00	\N	2026-04-07 09:39:55.486	2026-04-12 09:19:21.372	\N	0
impmnofhciqqhscfr	IQR-9589	南京农机所-开发项目	\N	ACTIVE	农业农村部南京农业机械化研究所	刘星雨	2025-01-01 00:00:00	\N	2026-04-07 09:39:55.673	2026-04-12 09:19:21.372	\N	0
impmnofhcjgt91tt6	IQR-9565	方舱检测	\N	ACTIVE	\N	杨飞潺	2025-01-01 00:00:00	\N	2026-04-07 09:39:55.699	2026-04-12 09:19:21.372	\N	0
impmnofhch6nny9l9	IQR-9614-6	南方科技大学-小产品材料费（智科特）	\N	COMPLETED	南方科技大学	杨飞潺	2025-01-01 00:00:00	2025-12-05 00:00:00	2026-04-07 09:39:55.616	2026-04-13 02:56:52.204	\N	0
impmnofhchabwg9wz	IQR-9614-5	南方科技大学-Franka（鲲航）	\N	COMPLETED	南方科技大学	杨飞潺	2025-01-01 00:00:00	\N	2026-04-07 09:39:55.621	2026-04-13 02:57:11.607	\N	0
impmnofhciiuvc9ss	IQR-9614-1	南方科技大学-材料费（智科特）	\N	COMPLETED	南方科技大学	杨飞潺	2025-01-01 00:00:00	\N	2026-04-07 09:39:55.665	2026-04-13 02:57:15.134	\N	0
impmnofhchccvubb2	IQR-9614-4	南方科技大学 gen3lite（雍简）	\N	COMPLETED	南方科技大学	杨飞潺	2025-01-01 00:00:00	2025-11-17 00:00:00	2026-04-07 09:39:55.623	2026-04-13 02:57:26.808	\N	0
impmnofhck5t8o7jd	IQR-9535	中电20所-16台上装	\N	COMPLETED	中国电子科技集团公司第二十研究所	杨飞潺	2025-05-20 00:00:00	2025-03-31 00:00:00	2026-04-07 09:39:55.724	2026-04-11 02:56:14.188	\N	0
impmnofhclilt6yp7	IQR-9530（未计入2025年统计）	重庆大学-无人化医学检测项目	\N	COMPLETED	重庆大学	杨飞潺	2025-10-22 00:00:00	\N	2026-04-07 09:39:55.772	2026-04-11 02:56:14.188	\N	0
impmnofhcln8x4w5h	IQR-9529	通透光学-光谱仪	\N	COMPLETED	通透光学仪器（成都）有限公司	公司	2025-01-29 00:00:00	\N	2026-04-07 09:39:55.778	2026-04-11 02:56:14.188	\N	0
impmnofhcmku1d9s9	IQR-9525	北航杭州研究院 多模态无人车	\N	COMPLETED	杭州市北京航空航天大学国际创新研究院（北京航空航天大学国际创新学院）	刘星雨	2025-01-02 00:00:00	2025-04-15 00:00:00	2026-04-07 09:39:55.811	2026-04-11 02:56:14.188	\N	0
impmnofhceg9sszjp	IQR-9648	北京理工大学-Bunker pro2.0材料费	\N	COMPLETED	北京理工大学	刘星雨	2025-01-01 00:00:00	\N	2026-04-07 09:39:55.519	2026-04-11 02:56:14.188	\N	0
impmnofhcehobvh5a	IQR-9645	国瑞恒升定位读取及写卡模块采购（防化院RFID）	\N	COMPLETED	北京国瑞恒升科技有限公司	公司	2025-01-01 00:00:00	\N	2026-04-07 09:39:55.52	2026-04-11 02:56:14.188	\N	0
impmnofhcf18luzjm	IQR-9630	北京唯实具身智能研究院-Tracer2.0&安装支架-	\N	COMPLETED	北京唯实具身智能研究院	杨飞潺	2025-01-01 00:00:00	\N	2026-04-07 09:39:55.539	2026-04-11 02:56:14.188	\N	0
impmnofhcf2rzeli5	IQR-9625	山东大学-Bunker Pro2.0	\N	COMPLETED	山东大学	刘星雨	2025-01-01 00:00:00	2025-11-17 00:00:00	2026-04-07 09:39:55.541	2026-04-11 02:56:14.188	\N	0
impmnofhcilvoriho	IQR-9611	清华大学-操作系统1套	\N	COMPLETED	清华大学	杨飞潺	2025-01-01 00:00:00	\N	2026-04-07 09:39:55.668	2026-04-11 02:56:14.188	\N	0
impmnofhcj61py3ic	IQR-9580	重庆机场服务器项目	\N	COMPLETED	重庆机场集团有限公司	杨飞潺	2025-01-01 00:00:00	\N	2026-04-07 09:39:55.69	2026-04-11 02:56:14.188	\N	0
impmnofhcjtpgytyy	IQR-9562	河南科技大学（25.4.27收到鲲航拆借款35万元，6.19返还）	\N	COMPLETED	郑州新马科技有限公司	杨飞潺	2025-01-01 00:00:00	2025-05-20 00:00:00	2026-04-07 09:39:55.712	2026-04-11 02:56:14.188	\N	0
impmnofhcjztpzjzz	IQR-9546-2	重庆大学 生安项目（课题3，医研院）	\N	COMPLETED	\N	\N	2025-01-01 00:00:00	\N	2026-04-07 09:39:55.718	2026-04-11 02:56:14.188	\N	0
impmnofhck0ur58s2	IQR-9546-3	重庆大学 防化院项目	\N	COMPLETED	\N	\N	2025-01-01 00:00:00	\N	2026-04-07 09:39:55.718	2026-04-11 02:56:14.188	\N	0
impmnofhck01wdor8	IQR-9542	国防科技大学- 6台上装 （项目取消，但有甲方有采购，金额待定）	\N	COMPLETED	中国人民解放军国防科技大学电子科学学院	刘星雨	2025-01-01 00:00:00	\N	2026-04-07 09:39:55.719	2026-04-11 02:56:14.188	\N	0
impmnofhcmeza9rcj	IQR-9527	北航杭州研究院 人形+轮足	\N	COMPLETED	\N	刘星雨	2025-01-01 00:00:00	\N	2026-04-07 09:39:55.804	2026-04-11 02:56:14.188	\N	0
i23mntpx7qiwg3ic	IQR-9374	北京化工大学	\N	COMPLETED	北京化工大学	杨飞潺	2023-06-28 00:00:00	2023-07-20 00:00:00	2026-04-11 02:31:03.017	2026-04-11 02:56:14.188	\N	0
impmnofhcmgfhjc3h	IQR-9526	北航杭州研究院 四足机器人	\N	COMPLETED	杭州市北京航空航天大学国际创新研究院（北京航空航天大学国际创新学院）	刘星雨	2025-01-01 00:00:00	2025-05-12 00:00:00	2026-04-07 09:39:55.807	2026-04-11 02:56:14.188	\N	0
impmnofhcnj20a6zt	IQR-9493	防化院 高通量涂布（二期）	\N	COMPLETED	\N	\N	2025-01-01 00:00:00	\N	2026-04-07 09:39:55.846	2026-04-11 02:56:14.188	\N	0
impmnofhcnk82gq8s	IQR-9484	启元实验室 刘老师材料台架（从清华项目与袁老师结算）	\N	COMPLETED	\N	\N	2025-01-01 00:00:00	\N	2026-04-07 09:39:55.846	2026-04-11 02:56:14.188	\N	0
i26mntomtkqgoi9k	IQR-9675	空天院-Scout小车及配件	\N	COMPLETED	中国科学院空天信息创新研究院	公司	2026-01-01 00:00:00	\N	2026-04-11 01:54:58.489	2026-04-11 02:56:14.188	\N	0
i26mntomtl7ru038	IQR-9674	华为-pika背包相机	\N	COMPLETED	华为	杨飞潺	2026-03-21 00:00:00	2026-03-30 00:00:00	2026-04-11 01:54:58.507	2026-04-11 02:56:14.188	\N	0
i26mntomtlaukjc4	IQR-9673	山东大学	\N	COMPLETED	山东大学	杨飞潺	2026-03-19 00:00:00	\N	2026-04-11 01:54:58.509	2026-04-11 02:56:14.188	\N	0
i26mntomtld9m0cs	IQR-9672	中南大学-动作感知交互平台	\N	COMPLETED	中南大学	刘星雨	2026-01-01 00:00:00	\N	2026-04-11 01:54:58.512	2026-04-11 02:56:14.188	\N	0
i26mntomtld2gm24	IQR-9671	山东大学	\N	COMPLETED	山东大学	杨飞潺	2026-03-09 00:00:00	\N	2026-04-11 01:54:58.513	2026-04-11 02:56:14.188	\N	0
i26mntomtle53jvz	IQR-9670	北京理工大学	\N	COMPLETED	北京理工大学	\N	2026-03-12 00:00:00	\N	2026-04-11 01:54:58.514	2026-04-11 02:56:14.188	\N	0
i26mntomtlfip9au	IQR-9668	北航-复合型自动化操作设备	\N	COMPLETED	北京航空航天大学	刘星雨	2026-03-12 00:00:00	\N	2026-04-11 01:54:58.515	2026-04-11 02:56:14.188	\N	0
i26mntomtlhd8ixi	IQR-9667	山东大学	\N	COMPLETED	山东大学	杨飞潺	2026-02-28 00:00:00	\N	2026-04-11 01:54:58.516	2026-04-11 02:56:14.188	\N	0
i26mntomtlluq3x5	IQR-9662	北京邮电大学-	\N	COMPLETED	北京邮电大学	杨飞潺	2026-01-01 00:00:00	\N	2026-04-11 01:54:58.52	2026-04-11 02:56:14.188	\N	0
i26mntomtlmv2gyi	IQR-9660	山东大学	\N	COMPLETED	山东大学	杨飞潺	2026-01-20 00:00:00	2026-01-31 00:00:00	2026-04-11 01:54:58.522	2026-04-11 02:56:14.188	\N	0
i26mntomtm0xcrat	IQR-9659-1	深圳市仁业科技有限公司-技术开发	\N	COMPLETED	深圳市仁业科技有限公司	杨飞潺	2026-01-21 00:00:00	\N	2026-04-11 01:54:58.536	2026-04-11 02:56:14.188	\N	0
i24mntp0yhhyaftl	IQR-9524	北京力通-双臂机器人	\N	COMPLETED	北京力通通信有限公司	刘星雨	2024-12-28 00:00:00	2025-03-10 00:00:00	2026-04-11 02:05:58.035	2026-04-11 02:56:14.188	\N	0
i24mntp0yi66tb8u	IQR-9523	北京工业大学-松灵机械臂-淘宝	\N	COMPLETED	北京工业大学	公司	2024-12-30 00:00:00	2024-12-31 00:00:00	2026-04-11 02:05:58.059	2026-04-11 02:56:14.188	\N	0
i24mntp0yi9d0lu5	IQR-9518	湖南大学-视觉模块技术测试	\N	COMPLETED	湖南大学	刘星雨	2024-01-01 00:00:00	\N	2026-04-11 02:05:58.062	2026-04-11 02:56:14.188	\N	0
i24mntp0yicxguv7	IQR-9513	中电54所 3台底盘+上装	\N	COMPLETED	中国电子科技集团公司第五十四研究所	杨飞潺	2024-12-25 00:00:00	2025-02-21 00:00:00	2026-04-11 02:05:58.065	2026-04-11 02:56:14.188	\N	0
i24mntp0yin6prrn	IQR-9500	农业农村部南京农业机械化研究所-服务	\N	COMPLETED	农业农村部南京农业机械化研究所	刘星雨	2024-11-27 00:00:00	\N	2026-04-11 02:05:58.076	2026-04-11 02:56:14.188	\N	0
i24mntp0yip92c17	IQR-9488	南方科技大学（移动双臂机器人）	\N	COMPLETED	南方科技大学	杨飞潺	2024-12-03 00:00:00	\N	2026-04-11 02:05:58.077	2026-04-11 02:56:14.188	\N	0
i24mntp0yiv3nct2	IQR-9477	锐格电子-移动机器人	\N	COMPLETED	湖南锐格电子科技有限公司	刘星雨	2024-01-01 00:00:00	2024-10-29 00:00:00	2026-04-11 02:05:58.084	2026-04-11 02:56:14.188	\N	0
i24mntp0yize0thm	IQR-9476	南方科技大学tb4带机械臂	\N	COMPLETED	南方科技大学	杨飞潺	2024-01-01 00:00:00	2024-12-03 00:00:00	2026-04-11 02:05:58.087	2026-04-11 02:56:14.188	\N	0
i24mntp0yjaom0vk	IQR-9474	上海微系统所 上装	\N	COMPLETED	中国科学院上海微系统与信息技术研究所	杨飞潺	2024-10-21 00:00:00	2024-11-18 00:00:00	2026-04-11 02:05:58.099	2026-04-11 02:56:14.188	\N	0
i24mntp0yjxssyc9	IQR-9465	杭州工原电子scout 2.0	\N	COMPLETED	杭州工原电子科技有限公司	刘星雨	2024-09-27 00:00:00	2024-10-10 00:00:00	2026-04-11 02:05:58.122	2026-04-11 02:56:14.188	\N	0
i24mntp0yk0udwy1	IQR-9463	北京航空航天大学-多模态项目	\N	COMPLETED	北京航空航天大学	杨飞潺	2024-10-21 00:00:00	2024-11-12 00:00:00	2026-04-11 02:05:58.125	2026-04-11 02:56:14.188	\N	0
i24mntp0yk2a146z	IQR-9461	叭八信息移动平台+控制器	\N	COMPLETED	叭八信息技术服务（云南）有限公司	刘星雨	2024-09-11 00:00:00	2024-09-25 00:00:00	2026-04-11 02:05:58.126	2026-04-11 02:56:14.188	\N	0
i24mntp0yk528toa	IQR-9460	卫勤所 -方舱机械臂调试外协	\N	COMPLETED	深圳悟时创新科技有限公司	杨飞潺	2024-01-01 00:00:00	\N	2026-04-11 02:05:58.129	2026-04-11 02:56:14.188	\N	0
i24mntp0ykmqcj9m	IQR-9456	北京大学室外移动操作机器人	\N	COMPLETED	北京大学	刘星雨	2024-08-23 00:00:00	\N	2026-04-11 02:05:58.146	2026-04-11 02:56:14.188	\N	0
i24mntp0yl2y7us1	IQR-9455	太原理工腕带式终端主板PCB设计外协合同	\N	COMPLETED	太原理工大学	杨飞潺	2024-08-12 00:00:00	\N	2026-04-11 02:05:58.162	2026-04-11 02:56:14.188	\N	0
i24mntp0yl3nrv40	IQR-9453	国防科技大学Scout mini	\N	COMPLETED	中国人民解放军国防科技大学电子科学学院	刘星雨	2024-07-10 00:00:00	2024-07-12 00:00:00	2026-04-11 02:05:58.163	2026-04-11 02:56:14.188	\N	0
i24mntp0yl5t90hb	IQR-9452	北方工业大学（代采）	\N	COMPLETED	北京工业大学	杨飞潺	2024-07-10 00:00:00	\N	2026-04-11 02:05:58.167	2026-04-11 02:56:14.188	\N	0
i24mntp0ylbbxhoc	IQR-9450	北京科技大学室外多模态感知机器人系统	\N	COMPLETED	北京科技大学	杨飞潺	2024-06-28 00:00:00	2024-08-19 00:00:00	2026-04-11 02:05:58.172	2026-04-11 02:56:14.188	\N	0
i24mntp0ylnla8dm	IQR-9448	北京邮电大学 franka	\N	COMPLETED	北京邮电大学	杨飞潺	2024-10-21 00:00:00	2024-10-23 00:00:00	2026-04-11 02:05:58.183	2026-04-11 02:56:14.188	\N	0
i24mntp0ylu504ds	IQR-9446	卫勤所定位导航算法验证平台（奥开信息）	\N	COMPLETED	北京奥开信息科技有限公司	杨飞潺	2024-09-11 00:00:00	\N	2026-04-11 02:05:58.19	2026-04-11 02:56:14.188	\N	0
i24mntp0ym5mfsra	IQR-9445	卫勤所轻小型柔性力控协作机械臂与多指灵巧操作手（互创动力）	\N	COMPLETED	北京互创动力科技有限公司	杨飞潺	2024-07-30 00:00:00	2024-08-21 00:00:00	2026-04-11 02:05:58.202	2026-04-11 02:56:14.188	\N	0
i24mntp0ymatw75d	IQR-9444	南京农机所-农机底盘远程通信控制软件委托开发	\N	COMPLETED	农业农村部南京农业机械化研究所	刘星雨	2024-06-25 00:00:00	\N	2026-04-11 02:05:58.207	2026-04-11 02:56:14.188	\N	0
i24mntp0ymb73pb6	IQR-9440	中科院自动化所Ranger Mini 3.0	\N	COMPLETED	中国科学院自动化研究所	杨飞潺	2024-06-27 00:00:00	2024-07-15 00:00:00	2026-04-11 02:05:58.208	2026-04-11 02:56:14.188	\N	0
i24mntp0ymgkjzmw	IQR-9439	重庆工商大学	\N	COMPLETED	重庆工商大学	刘星雨	2024-05-27 00:00:00	2024-09-09 00:00:00	2026-04-11 02:05:58.212	2026-04-11 02:56:14.188	\N	0
i24mntp0ymv1kmgj	IQR-9438	南方科技大学	\N	COMPLETED	南方科技大学	杨飞潺	2024-08-22 00:00:00	2024-08-23 00:00:00	2026-04-11 02:05:58.228	2026-04-11 02:56:14.188	\N	0
i24mntp0ymxz9kdh	IQR-9437	中国电子科技集团公司第二十研究所	\N	COMPLETED	中国电子科技集团公司第二十研究所	刘星雨	2024-05-30 00:00:00	2024-06-28 00:00:00	2026-04-11 02:05:58.23	2026-04-11 02:56:14.188	\N	0
i24mntp0yn8kd68q	IQR-9436	华中师范大学开发板套件（代采）	\N	COMPLETED	华中师范大学	刘星雨	2024-04-10 00:00:00	2024-04-15 00:00:00	2026-04-11 02:05:58.24	2026-04-11 02:56:14.188	\N	0
i24mntp0ynbam1po	IQR-9435	华中师范大学计算机学院	\N	COMPLETED	华中师范大学	刘星雨	2024-03-27 00:00:00	2024-03-28 00:00:00	2026-04-11 02:05:58.245	2026-04-11 02:56:14.188	\N	0
i24mntp0ynga6bn3	IQR-9434	天目山实验室机器人控制器（北航师晨洋代采）	\N	COMPLETED	北京航空航天大学	杨飞潺	2024-04-03 00:00:00	2024-06-25 00:00:00	2026-04-11 02:05:58.248	2026-04-11 02:56:14.188	\N	0
i24mntp0ynhy6tsg	IQR-9432	上海丽蟾（北京大学GEN3）	\N	COMPLETED	上海丽蟾科技有限公司	杨飞潺	2024-03-22 00:00:00	2024-07-08 00:00:00	2026-04-11 02:05:58.249	2026-04-11 02:56:14.188	\N	0
i24mntp0ylt1x7yp	IQR-9447	无人生物安全实验室	\N	ACTIVE	清华大学（课题2）	杨飞潺	2024-01-01 00:00:00	\N	2026-04-11 02:05:58.19	2026-04-12 09:19:21.372	\N	0
i24mntp0ynikojek	IQR-9429	清华大学神经形态视觉的感知与对抗系统	\N	COMPLETED	清华大学	杨飞潺	2024-01-31 00:00:00	2024-02-29 00:00:00	2026-04-11 02:05:58.251	2026-04-11 02:56:14.188	\N	0
i24mntp0ynmnhzog	IQR-9427	山东大学移动机器人研发底盘套件	\N	COMPLETED	山东大学	杨飞潺	2024-03-21 00:00:00	2024-08-23 00:00:00	2026-04-11 02:05:58.255	2026-04-11 02:56:14.188	\N	0
i24mntp0yo160ybi	IQR-9411	301医院大数据中心实验室建设（互创动力）	\N	COMPLETED	中国人民解放军总医院	杨飞潺	2024-06-12 00:00:00	2024-07-23 00:00:00	2026-04-11 02:05:58.269	2026-04-11 02:56:14.188	\N	0
i24mntp0yo3fx1pw	IQR-9425	301医院	\N	COMPLETED	中国人民解放军总医院	杨飞潺	2023-12-19 00:00:00	2024-07-23 00:00:00	2026-04-11 02:05:58.272	2026-04-11 02:56:14.188	\N	0
i24mntp0yodik8rc	IQR-9424	南京农机所界面开发	\N	COMPLETED	农业农村部南京农业机械化研究所	刘星雨	2024-01-01 00:00:00	\N	2026-04-11 02:05:58.281	2026-04-11 02:56:14.188	\N	0
i24mntp0yoejfk5x	IQR-9422	航天工程大学 上装	\N	COMPLETED	河南鑫弘测绘科技有限公司	杨飞潺	2024-01-04 00:00:00	2024-05-28 00:00:00	2026-04-11 02:05:58.282	2026-04-11 02:56:14.188	\N	0
i23mntpx7n6rynz6	IQR-9420	山东大学板材	\N	COMPLETED	山东大学	杨飞潺	2023-12-15 00:00:00	\N	2026-04-11 02:31:02.903	2026-04-11 02:56:14.188	\N	0
i23mntpx7nhoh9ut	IQR-9419	格力TB4 lite(开票抬头是个人）	\N	COMPLETED	个人	刘星雨	2023-12-15 00:00:00	\N	2026-04-11 02:31:02.907	2026-04-11 02:56:14.188	\N	0
i23mntpx7nps5d4e	IQR-9418	中南大学（长沙达迅）TB4 Standard	\N	COMPLETED	长沙达讯电子科技有限公司	刘星雨	2023-12-13 00:00:00	2023-12-13 00:00:00	2026-04-11 02:31:02.916	2026-04-11 02:56:14.188	\N	0
i23mntpx7nt5lp4y	IQR-9417	清华大学 边端大模型室外机器人系统	\N	COMPLETED	清华大学	杨飞潺	2023-12-25 00:00:00	2024-03-19 00:00:00	2026-04-11 02:31:02.92	2026-04-11 02:56:14.188	\N	0
i23mntpx7o5j303c	IQR-9416	辽宁材料实验室（鲲航）	\N	COMPLETED	沈阳市中治机械制造有限公司	杨飞潺	2023-12-22 00:00:00	\N	2026-04-11 02:31:02.931	2026-04-11 02:56:14.188	\N	0
i23mntpx7o7dzecm	IQR-9415	北京大学化学院叠装吸头	\N	COMPLETED	北京大学	杨飞潺	2023-12-11 00:00:00	\N	2026-04-11 02:31:02.933	2026-04-11 02:56:14.188	\N	0
i23mntpx7o7y9m3p	IQR-9414	北京邮电大学TB4	\N	COMPLETED	北京邮电大学	杨飞潺	2023-12-06 00:00:00	\N	2026-04-11 02:31:02.934	2026-04-11 02:56:14.188	\N	0
i23mntpx7o94w6uc	IQR-9409	字节跳动KINOVA GEN3机械臂	\N	COMPLETED	北京字跳网络技术公司	杨飞潺	2023-11-22 00:00:00	2023-12-27 00:00:00	2026-04-11 02:31:02.935	2026-04-11 02:56:14.188	\N	0
i23mntpx7oa9ui3v	IQR-9407	湖南大学-钢筋捆扎机器人	\N	COMPLETED	湖南大学	刘星雨	2023-11-17 00:00:00	2023-11-27 00:00:00	2026-04-11 02:31:02.937	2026-04-11 02:56:14.188	\N	0
i23mntpx7oskz938	IQR-9404	西北工业大学开发板套件	\N	COMPLETED	西北工业大学	杨飞潺	2023-11-28 00:00:00	2024-04-25 00:00:00	2026-04-11 02:31:02.955	2026-04-11 02:56:14.188	\N	0
i23mntpx7ozmmj6a	IQR-9403	香港理工大学	\N	COMPLETED	香港理工大学	刘星雨	2023-10-31 00:00:00	2023-11-08 00:00:00	2026-04-11 02:31:02.962	2026-04-11 02:56:14.188	\N	0
i23mntpx7p1k1omq	IQR-9402+9485	防化院样品采集非标项目	\N	COMPLETED	北京国瑞恒升科技有限公司	杨飞潺	2025-04-21 00:00:00	\N	2026-04-11 02:31:02.963	2026-04-11 02:56:14.188	\N	0
i23mntpx7p7qafzk	IQR-9400	南方科技大学（二指机械手）	\N	COMPLETED	上海鲲航智能科技有限公司	杨飞潺	2023-10-17 00:00:00	\N	2026-04-11 02:31:02.97	2026-04-11 02:56:14.188	\N	0
i23mntpx7paxfuna	IQR-9397	江淮前沿技术协同创新中心	\N	COMPLETED	\N	\N	2023-01-01 00:00:00	\N	2026-04-11 02:31:02.973	2026-04-11 02:56:14.188	\N	0
i23mntpx7pa0w335	IQR-9393	清华大学	\N	COMPLETED	清华大学	杨飞潺	2024-11-01 00:00:00	2024-01-02 00:00:00	2026-04-11 02:31:02.973	2026-04-11 02:56:14.188	\N	0
i23mntpx7pc196pl	IQR-9392	南开大学	\N	COMPLETED	南开大学	刘星雨	2023-09-22 00:00:00	2023-10-30 00:00:00	2026-04-11 02:31:02.975	2026-04-11 02:56:14.188	\N	0
i23mntpx7pm0mjaa	IQR-9389	北京大学化学院 移液器	\N	COMPLETED	北京大学	杨飞潺	2023-01-01 00:00:00	\N	2026-04-11 02:31:02.985	2026-04-11 02:56:14.188	\N	0
i23mntpx7pnhdyw5	IQR-9388	重庆大学	\N	COMPLETED	重庆大学	杨飞潺	2023-09-13 00:00:00	2023-10-13 00:00:00	2026-04-11 02:31:02.985	2026-04-11 02:56:14.188	\N	0
i23mntpx7ppj3vfg	IQR-9386	通用人工智能研究院	\N	COMPLETED	通用人工智能研究院	杨飞潺	2023-09-13 00:00:00	2023-11-30 00:00:00	2026-04-11 02:31:02.988	2026-04-11 02:56:14.188	\N	0
i23mntpx7pross4v	IQR-9384-1	南京农机所	\N	COMPLETED	农业农村部南京农业机械化研究所	刘星雨	2023-09-06 00:00:00	\N	2026-04-11 02:31:02.99	2026-04-11 02:56:14.188	\N	0
i23mntpx7ptj07dx	IQR-9384-2	南京农机所	\N	COMPLETED	农业农村部南京农业机械化研究所	刘星雨	2023-09-21 00:00:00	2023-10-11 00:00:00	2026-04-11 02:31:02.991	2026-04-11 02:56:14.188	\N	0
i23mntpx7puvzsvp	IQR-9384-3	南京农机所	\N	COMPLETED	农业农村部南京农业机械化研究所	刘星雨	2023-12-07 00:00:00	\N	2026-04-11 02:31:02.993	2026-04-11 02:56:14.188	\N	0
i23mntpx7pvdjzds	IQR-9383	中南大学（长沙达讯电子科技有限公司）	\N	COMPLETED	长沙达讯电子科技有限公司	刘星雨	2023-09-25 00:00:00	2023-10-10 00:00:00	2026-04-11 02:31:02.994	2026-04-11 02:56:14.188	\N	0
i23mntpx7q4i6v1d	IQR-9381	南京工程学院（鲲航）	\N	COMPLETED	上海鲲航智能科技有限公司	杨飞潺	2023-09-13 00:00:00	2023-12-25 00:00:00	2026-04-11 02:31:03.003	2026-04-11 02:56:14.188	\N	0
i23mntpx7qf44gxx	IQR-9379	重庆大学	\N	COMPLETED	重庆大学	杨飞潺	2023-08-14 00:00:00	2023-09-01 00:00:00	2026-04-11 02:31:03.014	2026-04-11 02:56:14.188	\N	0
i23mntpx7qk50jhk	IQR-9373	东方奔腾	\N	COMPLETED	北京东方奔腾信息技术有限公司	杨飞潺	2023-06-19 00:00:00	2023-06-20 00:00:00	2026-04-11 02:31:03.019	2026-04-11 02:56:14.188	\N	0
i23mntpx7qt2pui3	IQR-9370	西安城市发展集团-中航国际航空发展有限公司	\N	COMPLETED	西安城市发展集团	刘星雨	2023-06-13 00:00:00	2023-06-19 00:00:00	2026-04-11 02:31:03.028	2026-04-11 02:56:14.188	\N	0
i23mntpx7r1kjxae	IQR-9369	西北工业大学	\N	COMPLETED	西北工业大学	杨飞潺	2023-06-29 00:00:00	2023-07-03 00:00:00	2026-04-11 02:31:03.036	2026-04-11 02:56:14.188	\N	0
i23mntpx7r5ecyye	IQR-9368	海军工程大学	\N	COMPLETED	海军工程大学（松灵）	刘星雨	2023-06-02 00:00:00	2023-06-05 00:00:00	2026-04-11 02:31:03.039	2026-04-11 02:56:14.188	\N	0
i23mntpx7r69rd93	IQR-9367	大连理工大学	\N	COMPLETED	大连理工大学	杨飞潺	2023-05-30 00:00:00	2023-07-03 00:00:00	2026-04-11 02:31:03.041	2026-04-11 02:56:14.188	\N	0
i23mntpx7r9r70km	IQR-9366	福州兴闽科技（福建理工）	\N	COMPLETED	福州兴闽科技有限公司	刘星雨	2023-07-04 00:00:00	2023-07-05 00:00:00	2026-04-11 02:31:03.044	2026-04-11 02:56:14.188	\N	0
i23mntpx7rcgkmmt	IQR-9364-1	南方科技大学TB4	\N	COMPLETED	南方科技大学	杨飞潺	2023-06-19 00:00:00	2023-09-06 00:00:00	2026-04-11 02:31:03.047	2026-04-11 02:56:14.188	\N	0
i23mntpx7rkawai3	IQR-9364-2	南方科技大学TB4	\N	COMPLETED	北京智云信达科技有限公司	杨飞潺	2023-10-16 00:00:00	2023-09-16 00:00:00	2026-04-11 02:31:03.054	2026-04-11 02:56:14.188	\N	0
i23mntpx7rl0p4ua	IQR-9363	字节跳动	\N	COMPLETED	字节跳动	杨飞潺	2023-05-15 00:00:00	2023-05-16 00:00:00	2026-04-11 02:31:03.056	2026-04-11 02:56:14.188	\N	0
i23mntpx7rnrukid	IQR-9361	之江实验室	\N	COMPLETED	之江实验室	杨飞潺	2023-04-25 00:00:00	2023-04-26 00:00:00	2026-04-11 02:31:03.058	2026-04-11 02:56:14.188	\N	0
i23mntpx7rp72amn	IQR-9359	山东理工（淄博景辰贸易有限公司）	\N	COMPLETED	淄博景辰贸易有限公司	杨飞潺	2023-04-23 00:00:00	2023-05-08 00:00:00	2026-04-11 02:31:03.059	2026-04-11 02:56:14.188	\N	0
i23mntpx7rq4gxhh	IQR-9358	北京大学化学院	\N	COMPLETED	北京大学化学院	杨飞潺	2023-04-11 00:00:00	2023-04-19 00:00:00	2026-04-11 02:31:03.061	2026-04-11 02:56:14.188	\N	0
i23mntpx7rtswq9l	IQR-9354	贵州翰凯斯	\N	COMPLETED	贵州翰凯斯	付付	2023-03-21 00:00:00	2023-03-24 00:00:00	2026-04-11 02:31:03.064	2026-04-11 02:56:14.188	\N	0
i23mntpx7ruvo1bi	IQR-9353	中科大 末端执行器	\N	COMPLETED	中国科学技术大学	杨飞潺	2023-04-24 00:00:00	2023-05-05 00:00:00	2026-04-11 02:31:03.064	2026-04-11 02:56:14.188	\N	0
i23mntpx7rwup079	IQR-9352	燕山大学	\N	COMPLETED	燕山大学	刘星雨	2023-05-15 00:00:00	2023-05-15 00:00:00	2026-04-11 02:31:03.067	2026-04-11 02:56:14.188	\N	0
i23mntpx7rzytaio	IQR-9351	济南大学	\N	COMPLETED	山东跃骏智能科技有限公司	杨飞潺	2023-04-24 00:00:00	\N	2026-04-11 02:31:03.07	2026-04-11 02:56:14.188	\N	0
i23mntpx7s8rpo4h	IQR-9347	大连理工大学	\N	COMPLETED	北京飞宇星电子科技有限公司	杨飞潺	2023-03-14 00:00:00	2023-05-10 00:00:00	2026-04-11 02:31:03.078	2026-04-11 02:56:14.188	\N	0
i23mntpx7sc0xtvh	IQR-9345	国防科技大学（松灵）	\N	COMPLETED	国防科技大学（松灵）	刘星雨	2023-04-24 00:00:00	2023-02-21 00:00:00	2026-04-11 02:31:03.083	2026-04-11 02:56:14.188	\N	0
i23mntpx7sdpjh5q	IQR-9344	西北工业大学	\N	COMPLETED	\N	刘星雨	2023-02-20 00:00:00	2023-05-15 00:00:00	2026-04-11 02:31:03.084	2026-04-11 02:56:14.188	\N	0
i23mntpx7sfghspz	IQR-9342	中船航海（国防）室外移动机器人	\N	COMPLETED	中船航海科技有限责任公司	杨飞潺	2023-03-16 00:00:00	2023-03-27 00:00:00	2026-04-11 02:31:03.086	2026-04-11 02:56:14.188	\N	0
i23mntpx7sn8xldu	IQR-9341	之江实验室 非夕Rozon4	\N	COMPLETED	之江实验室	杨飞潺	2023-02-15 00:00:00	2023-03-22 00:00:00	2026-04-11 02:31:03.094	2026-04-11 02:56:14.188	\N	0
i23mntpx7spjp1m3	IQR-9324	山东大学	\N	COMPLETED	山东大学	杨飞潺	2023-02-22 00:00:00	2023-05-13 00:00:00	2026-04-11 02:31:03.096	2026-04-11 02:56:14.188	\N	0
\.


--
-- Data for Name: software; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.software (id, name, description, github_url, created_at, updated_at, category) FROM stdin;
sw_ouster_sdk	Ouster SDK	Ouster 激光雷达官方SDK，支持OS0/OS1系列	https://github.com/ouster-lidar/ouster-sdk	2026-04-11 02:52:58.702	2026-04-11 02:52:58.702	驱动软件
sw_realsense_sdk	RealSense SDK	Intel RealSense 深度相机SDK，支持D435/D455	https://github.com/IntelRealSense/librealsense	2026-04-11 02:52:58.702	2026-04-11 02:52:58.702	驱动软件
sw_orbbec_sdk	Orbbec SDK	奥比中光深度相机SDK，支持Femto Bolt/Mega	https://github.com/orbbec/OrbbecSDK	2026-04-11 02:52:58.702	2026-04-11 02:52:58.702	驱动软件
sw_kinect_sdk	Azure Kinect SDK	Microsoft Azure Kinect DK SDK	https://github.com/microsoft/Azure-Kinect-Sensor-SDK	2026-04-11 02:52:58.702	2026-04-11 02:52:58.702	驱动软件
sw_robosense_sdk	RoboSense SDK	速腾聚创激光雷达SDK，支持Helios系列	https://github.com/RoboSense-LiDAR/rslidar_sdk	2026-04-11 02:52:58.702	2026-04-11 02:52:58.702	驱动软件
sw_livox_sdk	Livox SDK	Livox/觅道激光雷达SDK，支持MID 360	https://github.com/Livox-SDK/Livox-SDK2	2026-04-11 02:52:58.702	2026-04-11 02:52:58.702	驱动软件
sw_wit_sdk	WitMotion SDK	维特智能IMU/GPS传感器SDK	\N	2026-04-11 02:52:58.702	2026-04-11 02:52:58.702	驱动软件
sw_kinova_sdk	Kinova Kortex SDK	Kinova机械臂Kortex API SDK	https://github.com/Kinovarobotics/kortex	2026-04-11 02:52:58.702	2026-04-11 02:52:58.702	驱动软件
sw_ur_sdk	Universal Robots SDK	UR机械臂RTDE/URScript驱动	https://github.com/UniversalRobots/RTDE_Python_Client_Library	2026-04-11 02:52:58.702	2026-04-11 02:52:58.702	驱动软件
sw_dobot_sdk	Dobot CR SDK	越疆机械臂CR系列控制SDK	\N	2026-04-11 02:52:58.702	2026-04-11 02:52:58.702	驱动软件
sw_franka_sdk	libfranka	Franka Emika机械臂实时控制库	https://github.com/frankaemika/libfranka	2026-04-11 02:52:58.702	2026-04-11 02:52:58.702	驱动软件
sw_robotiq_sdk	Robotiq Driver	Robotiq夹爪/力矩传感器驱动	https://github.com/ros-industrial/robotiq	2026-04-11 02:52:58.702	2026-04-11 02:52:58.702	驱动软件
sw_agilex_sdk	AgileX SDK	松灵底盘SDK，支持Scout/Ranger/Bunker/Hunter/Tracer/Limo	https://github.com/agilexrobotics	2026-04-11 02:52:58.702	2026-04-11 02:52:58.702	驱动软件
sw_rplidar_sdk	RPLIDAR SDK	思岚激光雷达SDK，支持A1/A2系列	https://github.com/Slamtec/rplidar_sdk	2026-04-11 02:52:58.702	2026-04-11 02:52:58.702	驱动软件
sw_gelsight_sdk	GelSight SDK	GelSight触觉传感器SDK	https://github.com/gelsightinc/gsrobotics	2026-04-11 02:52:58.702	2026-04-11 02:52:58.702	驱动软件
sw_zed_sdk	ZED SDK	Stereolabs ZED双目相机SDK	\N	2026-04-11 02:52:58.702	2026-04-11 02:52:58.702	驱动软件
sw_iqr_nav	IQR Navigation	IQR自主导航控制软件，支持SLAM建图和路径规划	\N	2026-04-11 02:52:58.702	2026-04-11 02:52:58.702	控制软件
sw_iqr_arm_ctrl	IQR Arm Control	IQR机械臂运动控制软件，支持轨迹规划和力控	\N	2026-04-11 02:52:58.702	2026-04-11 02:52:58.702	控制软件
sw_iqr_perception	IQR Perception	IQR多传感器融合感知软件	\N	2026-04-11 02:52:58.702	2026-04-11 02:52:58.702	控制软件
sw_iqr_teleop	IQR Teleop	IQR远程遥操作控制软件	\N	2026-04-11 02:52:58.702	2026-04-11 02:52:58.702	控制软件
sw_iqr_power	IQR Power Management	IQR电源管理和分配板固件	\N	2026-04-11 02:52:58.702	2026-04-11 02:52:58.702	控制软件
sw_iqr_ptu	IQR PTU Control	IQR云台控制固件	\N	2026-04-11 02:52:58.702	2026-04-11 02:52:58.702	控制软件
sw_iqr_robot_os	IQR Robot OS	IQR机器人操作系统中台，集成导航、感知、控制	\N	2026-04-11 02:52:58.702	2026-04-11 02:52:58.702	机器人中台
sw_iqr_robot_studio	IQR Robot Studio	机器人可视化编程和调试工具	\N	2026-04-11 02:52:58.702	2026-04-11 02:52:58.702	机器人中台
sw_iqr_slam	IQR SLAM	IQR SLAM建图和定位模块	\N	2026-04-11 02:52:58.702	2026-04-11 02:52:58.702	机器人中台
sw_ros2	ROS 2	Robot Operating System 2 基础框架	https://github.com/ros2	2026-04-11 02:52:58.702	2026-04-11 02:52:58.702	机器人中台
sw_iqr_lab_os	IQR Lab OS	IQR实验室自动化仪器中台软件	\N	2026-04-11 02:52:58.702	2026-04-11 02:52:58.702	仪器中台
sw_iqr_sample	IQR Sample Manager	样品采集和管理软件	\N	2026-04-11 02:52:58.702	2026-04-11 02:52:58.702	仪器中台
sw_iqr_pipette	IQR Pipette Control	移液器自动化控制软件	\N	2026-04-11 02:52:58.702	2026-04-11 02:52:58.702	仪器中台
sw_iqr_scout_upper	IQR Scout上装系统	Scout系列标准上装集成软件包	\N	2026-04-11 02:52:58.702	2026-04-11 02:52:58.702	项目软件
sw_iqr_tb4	IQR TB4 System	TB4教育机器人系统软件	\N	2026-04-11 02:52:58.702	2026-04-11 02:52:58.702	项目软件
sw_iqr_booster	IQR Booster System	Booster Moma移动操作平台软件	\N	2026-04-11 02:52:58.702	2026-04-11 02:52:58.702	项目软件
sw_iqr_lab_assistant	IQR Lab Assistant	实验室助手机器人项目软件	\N	2026-04-11 02:52:58.702	2026-04-11 02:52:58.702	项目软件
sw_iqr_bio_safety	IQR Bio Safety	移动式生物安全检测系统软件	\N	2026-04-11 02:52:58.702	2026-04-11 02:52:58.702	项目软件
sw_iqr_construction	IQR Construction	建筑施工机器人控制软件（钢筋捆扎等）	\N	2026-04-11 02:52:58.702	2026-04-11 02:52:58.702	项目软件
\.


--
-- Data for Name: software_categories; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.software_categories (id, name, color, sort_order, created_at) FROM stdin;
scat_driver	驱动软件	#1677ff	0	2026-04-11 02:38:54.907
scat_control	控制软件	#52c41a	1	2026-04-11 02:38:54.907
scat_robot	机器人中台	#722ed1	2	2026-04-11 02:38:54.907
scat_instrument	仪器中台	#fa8c16	3	2026-04-11 02:38:54.907
scat_project	项目软件	#13c2c2	4	2026-04-11 02:38:54.907
scat_mindreal	MindRealm	#eb2f96	5	2026-04-11 02:38:54.907
\.


--
-- Data for Name: software_documents; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.software_documents (id, software_id, title, file_url, file_name, file_size, external_url, uploaded_by, created_at) FROM stdin;
\.


--
-- Data for Name: software_versions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.software_versions (id, software_id, version, release_date, release_notes, github_tag, created_at, changelog, updated_by) FROM stdin;
\.


--
-- Data for Name: task_attachments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.task_attachments (id, task_id, document_id, file_url, file_name, file_size, created_at) FROM stdin;
\.


--
-- Data for Name: task_dependencies; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.task_dependencies (id, predecessor_id, successor_id, created_at) FROM stdin;
\.


--
-- Data for Name: task_stages; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.task_stages (id, name, color, sort_order, is_final, created_at, updated_at) FROM stdin;
cmnilqigy0000qgbo89edab5h	待办	#8c8c8c	0	f	2026-04-03 07:48:23.938	2026-04-03 07:48:23.938
cmnilqigy0001qgboe6cn41zx	进行中	#1677ff	1	f	2026-04-03 07:48:23.938	2026-04-03 07:48:23.938
cmnilqigy0002qgbok6h6ebse	测试中	#faad14	2	f	2026-04-03 07:48:23.938	2026-04-03 07:48:23.938
cmnilqigy0003qgbor8dccnv4	已完成	#52c41a	3	t	2026-04-03 07:48:23.938	2026-04-03 07:48:23.938
cmnixf1430004qgbo9tpsvca7	里程碑	#1677ff	4	f	2026-04-03 13:15:23.619	2026-04-03 13:15:23.619
\.


--
-- Data for Name: tasks; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tasks (id, project_id, parent_id, title, description, priority, assignee, progress, start_date, end_date, sort_order, created_at, updated_at, stage_id) FROM stdin;
tdmnvjyy51r5y8x	impmnofhclru3fwh7	\N	调试+使用说明	阶段: 项目执行\n备注: AGV硬件故障，PC的can通信异常，IMU异常\n状态: ✅ 已完成\n类型: 执行项目	MEDIUM	王佐杰	100	2026-02-23 16:00:00	2026-03-02 16:00:00	1	2026-04-12 09:19:58.545	2026-04-12 09:19:58.545	cmnilqigy0003qgbor8dccnv4
tdmnvjyy5bs2y27	impmnofhciqqhscfr	\N	客户提出问题修复	阶段: 项目执行\n备注: 文档资料整理增加一天\n状态: ✅ 已完成\n类型: 执行项目	MEDIUM	黄谦	100	2026-02-23 16:00:00	2026-03-01 16:00:00	2	2026-04-12 09:19:58.555	2026-04-12 09:19:58.555	cmnilqigy0003qgbor8dccnv4
tdmnvjyy5cmqlvb	impmnofhcding7aab	\N	梅卡曼德真实物料操作测试	阶段: 项目执行\n备注: 平面点云数据良好，未发现明显反光缺失。等待物料加工返回测试\n状态: ✅ 已完成\n类型: 执行项目	MEDIUM	刘航	100	2026-02-27 16:00:00	2026-02-27 16:00:00	3	2026-04-12 09:19:58.557	2026-04-12 09:19:58.557	cmnilqigy0003qgbor8dccnv4
tdmnvjyy5fppago	impmnofhcding7aab	\N	测试方案评审	阶段: 项目联合调试和内部验收\n备注: 分部门进行测试方案介绍\n状态: ✅ 已完成\n类型: 冲刺项目	URGENT	武永禄	100	2026-03-26 16:00:00	2026-03-26 16:00:00	4	2026-04-12 09:19:58.559	2026-04-12 09:19:58.559	cmnilqigy0003qgbor8dccnv4
tdmnvjyy5ghpn6y	impmnofhcding7aab	\N	测试具体流程方法	阶段: 项目联合调试和内部验收\n备注: 根据目标设计具体测试流程、方法、测试结果产出和时间节点\n状态: ✅ 已完成\n类型: 冲刺项目	URGENT	姚文瑞, 李雨辰, 刘航	100	2026-03-02 16:00:00	2026-03-03 16:00:00	5	2026-04-12 09:19:58.56	2026-04-12 09:19:58.56	cmnilqigy0003qgbor8dccnv4
tdmnvjyy5kr0r8w	impmnofhcding7aab	\N	物理所项目部署、测试安排	阶段: 项目执行\n备注: 研发部门对接\n状态: ✅ 已完成\n类型: 执行项目	MEDIUM	武永禄	100	2026-02-23 16:00:00	2026-02-27 16:00:00	6	2026-04-12 09:19:58.564	2026-04-12 09:19:58.564	cmnilqigy0003qgbor8dccnv4
tdmnvjyy5k7jcn5	impmnofhcding7aab	\N	3月10日 硬件全部到齐	阶段: 项目执行\n备注: 硬件全部组装完毕\n状态: ✅ 已完成\n类型: 执行项目	MEDIUM	张宗义	100	\N	2026-03-23 16:00:00	7	2026-04-12 09:19:58.565	2026-04-12 09:19:58.565	cmnilqigy0003qgbor8dccnv4
tdmnvjyy5mzf54i	impmnofhcding7aab	\N	项目进入综合调试	阶段: 项目现场部署和验收\n备注: 硬件安装完毕，进入内部测试，\n状态: ✅ 已完成\n类型: 冲刺项目	URGENT	武永禄	100	2026-03-23 16:00:00	2026-03-25 16:00:00	8	2026-04-12 09:19:58.566	2026-04-12 09:19:58.566	cmnilqigy0003qgbor8dccnv4
tdmnvjyy5m3tchb	impmnofhcding7aab	\N	第三方测试对接	阶段: 项目执行\n备注: 对接房老师、王薇、杨老师，王薇提供测试目的和要求，对方房老师安排测试过程，对接杨老师要测试结果\n状态: ❗已延期\n类型: 执行项目	MEDIUM	姚文瑞	50	2026-02-23 16:00:00	2026-03-14 16:00:00	9	2026-04-12 09:19:58.566	2026-04-12 09:19:58.566	cmnilqigy0001qgboe6cn41zx
tdmnvjyy5nh8tfs	impmnofhcding7aab	\N	样品库和移动机器人测试	阶段: 项目联合调试和内部验收\n备注: 样品库和移动机器人的抓取对接\n状态: ❗已延期\n类型: 冲刺项目	URGENT	刘航	50	2026-03-26 16:00:00	2026-04-08 16:00:00	10	2026-04-12 09:19:58.567	2026-04-12 09:19:58.567	cmnilqigy0001qgboe6cn41zx
tdmnvjyy5os9a14	impmnofhcding7aab	\N	内部综合测试完成	阶段: 项目联合调试和内部验收\n备注: 内部综合测试完毕\n状态: ❗已延期\n类型: 冲刺项目	URGENT	武永禄	50	2026-03-26 16:00:00	2026-04-08 16:00:00	11	2026-04-12 09:19:58.568	2026-04-12 09:19:58.568	cmnilqigy0001qgboe6cn41zx
tdmnvjyy5p5rmxt	impmnofhcjgt91tt6	\N	硬件调试	阶段: 项目执行\n备注: 对接小武、宗义\n状态: ✅ 已完成\n类型: 执行项目	MEDIUM	李雨辰	100	2026-02-23 16:00:00	2026-03-05 16:00:00	12	2026-04-12 09:19:58.569	2026-04-12 09:19:58.569	cmnilqigy0003qgbor8dccnv4
tdmnvjyy5pky0pv	impmnofhciqqhscfr	\N	单车避障功能优化测试，使用ranger测试	阶段: 项目执行\n备注: 顺延，算法适配研发难度超预期，延长三天，由刘航协助王佐杰继续推进\n状态: ✅ 已完成\n类型: 执行项目	MEDIUM	王佐杰, 刘航	100	2026-03-01 16:00:00	2026-03-10 16:00:00	13	2026-04-12 09:19:58.569	2026-04-12 09:19:58.569	cmnilqigy0003qgbor8dccnv4
tdmnvjyy5pfyvza	impmnofhciqqhscfr	\N	MPC控制器总结	阶段: 项目执行\n备注: 顺延\n状态: ✅ 已完成\n类型: 执行项目	MEDIUM	王佐杰	100	2026-03-03 16:00:00	2026-04-03 16:00:00	14	2026-04-12 09:19:58.569	2026-04-12 09:19:58.569	cmnilqigy0003qgbor8dccnv4
tdmnvjyy5q25qzt	impmnofhciqqhscfr	\N	客户测试后的二轮修复	备注: 暂时没有需求，客户近期使用少\n状态: ✅ 已完成\n类型: 执行项目	MEDIUM	王佐杰	100	2026-03-08 16:00:00	2026-03-29 16:00:00	15	2026-04-12 09:19:58.57	2026-04-12 09:19:58.57	cmnilqigy0003qgbor8dccnv4
tdmnvjyy5s9okrk	impmnofhciqqhscfr	\N	现场部署调试	阶段: 项目执行\n备注: 顺延，根据优化情况让客户进行尝试，无法实现佐杰现场调试。远程调试开始\n状态: ✅ 已完成\n类型: 执行项目	MEDIUM	王佐杰	100	2026-03-05 16:00:00	2026-03-17 16:00:00	16	2026-04-12 09:19:58.572	2026-04-12 09:19:58.572	cmnilqigy0003qgbor8dccnv4
tdmnvjyy5t5g53z	i23mntpx7qlemioe	\N	机械臂故障测试	阶段: 项目执行\n备注: 未发现异常，计划测试方式，接近防化运行方式测试，仍无问题回到防化100%原环境重新测试。\n状态: ✅ 已完成	MEDIUM	刘航	100	2026-03-10 16:00:00	2026-03-01 16:00:00	17	2026-04-12 09:19:58.573	2026-04-12 09:19:58.573	cmnilqigy0003qgbor8dccnv4
tdmnvjyy5u5wcag	impmnofhcfeg1ij4n	\N	现场设备调试	阶段: 项目执行\n备注: 等待下周进行\n状态: ✅ 已完成	MEDIUM	黄谦	100	2026-03-05 16:00:00	2026-03-05 16:00:00	19	2026-04-12 09:19:58.574	2026-04-12 09:19:58.574	cmnilqigy0003qgbor8dccnv4
tdmnvjyy5vqa6fs	i24mntp0yk9sez2g	\N	对已完成新部署简化功能进行测试	阶段: 项目执行\n备注: 待定开始，优化后融合里程计是否符合使用需求\n顺延一天开始\n北信科与多机插入，延后两天\n3/9 GPS服务到期等待恢复，延后，插入数采VLA研发。\n状态: ❗已延期\n类型: 执行项目	MEDIUM	黄谦, 刘航	50	2026-03-16 16:00:00	2026-04-02 16:00:00	20	2026-04-12 09:19:58.575	2026-04-12 09:19:58.575	cmnilqigy0001qgboe6cn41zx
tdmnvjyy5v6pwoj	i24mntp0yk9sez2g	\N	多机验收简化方案进一步完善确认	阶段: 项目执行\n备注: 闭源方案，以及对整体简化完成度实现评估，\n进行中，今天完成\n状态: ❗已延期\n类型: 执行项目	MEDIUM	刘航	50	2026-03-29 16:00:00	2026-03-29 16:00:00	22	2026-04-12 09:19:58.575	2026-04-12 09:19:58.575	cmnilqigy0001qgboe6cn41zx
tdmnvjyy5wmewya	impmnofhcjgt91tt6	\N	内部验收方案评审	阶段: 项目联合调试和内部验收\n状态: ✅ 已完成\n类型: 里程碑	HIGH	武永禄	100	\N	2026-03-05 16:00:00	24	2026-04-12 09:19:58.576	2026-04-12 09:19:58.576	cmnilqigy0003qgbor8dccnv4
tdmnvjyy5w7hlns	impmnofhciiuvc9ss	\N	南科大项目的BOM/安排	阶段: 项目启动对接\n状态: ✅ 已完成\n类型: 里程碑	HIGH	张宗义	100	\N	2026-03-02 16:00:00	25	2026-04-12 09:19:58.576	2026-04-12 09:19:58.576	cmnilqigy0003qgbor8dccnv4
tdmnvjyy5xwvw2s	impmnofhciiuvc9ss	\N	项目启动会	阶段: 项目启动对接\n备注: 宗义提供物料流、信息流和控制流三个表格\n状态: ✅ 已完成\n类型: 执行项目	MEDIUM	张宗义	100	\N	2026-03-08 16:00:00	26	2026-04-12 09:19:58.577	2026-04-12 09:19:58.577	cmnilqigy0003qgbor8dccnv4
tdmnvjyy5x6uoqr	impmnofhciiuvc9ss	\N	软件方案评审	阶段: 项目启动对接\n状态: ❗已延期\n类型: 执行项目	MEDIUM	姚文瑞	50	2026-03-08 16:00:00	2026-03-12 16:00:00	27	2026-04-12 09:19:58.577	2026-04-12 09:19:58.577	cmnilqigy0001qgboe6cn41zx
tdmnvjyy5xcquk7	impmnofhciiuvc9ss	\N	机器人执行方案评审	阶段: 项目启动对接\n备注: 工作流程，机器人工程师发问卷给系统工程（宗义）\n状态: ✅ 已完成\n类型: 执行项目	MEDIUM	刘航	100	\N	2026-03-16 16:00:00	28	2026-04-12 09:19:58.577	2026-04-12 09:19:58.577	cmnilqigy0003qgbor8dccnv4
tdmnvjyy5y4vufp	impmnofhclru3fwh7	\N	米文返场修	状态: ✅ 已完成\n类型: 执行项目	MEDIUM	王佐杰	100	2026-03-01 16:00:00	2026-03-08 16:00:00	29	2026-04-12 09:19:58.578	2026-04-12 09:19:58.578	cmnilqigy0003qgbor8dccnv4
tdmnvjyy5yhhf2f	impmnofhciiuvc9ss	\N	项目对接	阶段: 项目执行\n备注: 方案布局+执行流程梳理\n状态: ✅ 已完成\n类型: 执行项目	MEDIUM	高红雷	100	2026-03-24 16:00:00	2026-03-25 16:00:00	31	2026-04-12 09:19:58.578	2026-04-12 09:19:58.578	cmnilqigy0003qgbor8dccnv4
tdmnvjyy5zm8eq4	impmnofhciiuvc9ss	\N	结构设计	阶段: 项目执行\n备注: 样本接收模块\n状态: ✅ 已完成\n类型: 执行项目	MEDIUM	高红雷	100	2026-03-31 16:00:00	2026-04-01 16:00:00	32	2026-04-12 09:19:58.579	2026-04-12 09:19:58.579	cmnilqigy0003qgbor8dccnv4
tdmnvjyy60e2h11	impmnofhciiuvc9ss	\N	扫码模块	阶段: 项目执行\n备注: 扫码模块\n状态: 🕖 剩余少于 30 天	MEDIUM	高红雷	30	2026-04-01 16:00:00	2026-04-15 16:00:00	33	2026-04-12 09:19:58.58	2026-04-12 09:19:58.58	cmnilqigy0001qgboe6cn41zx
tdmnvjyy606zr2c	impmnofhciiuvc9ss	\N	涡旋混匀仪、结构、自动化适配修改	阶段: 项目执行\n备注: 涡旋混匀仪、结构、自动化适配修改\n状态: ✅ 已完成\n类型: 执行项目	MEDIUM	高红雷	100	2026-03-11 16:00:00	2026-03-13 16:00:00	34	2026-04-12 09:19:58.58	2026-04-12 09:19:58.58	cmnilqigy0003qgbor8dccnv4
tdmnvjyy60n3lyd	impmnofhciiuvc9ss	\N	离心机，采购、测绘、固定结构	阶段: 项目执行\n备注: 离心机，采购、测绘、固定结构\n状态: 🕖 剩余少于 30 天	MEDIUM	高红雷	30	2026-04-01 16:00:00	2026-04-15 16:00:00	35	2026-04-12 09:19:58.58	2026-04-12 09:19:58.58	cmnilqigy0001qgboe6cn41zx
tdmnvjyy61hkojl	impmnofhciiuvc9ss	\N	移液模组，大肯桁架（加液、移液器、开盖），移液工作位置	阶段: 项目执行\n备注: 移液模组，大肯桁架（加液、移液器、开盖），移液工作位置\n状态: 🕖 剩余少于 30 天	MEDIUM	高红雷	30	2026-03-29 16:00:00	2026-04-15 16:00:00	36	2026-04-12 09:19:58.581	2026-04-12 09:19:58.581	cmnilqigy0001qgboe6cn41zx
tdmnvjyy62pbsqh	impmnofhciiuvc9ss	\N	涂布模块，结构、高温消毒、涂布工具	阶段: 项目执行\n备注: 涂布模块，结构、高温消毒、涂布工具\n状态: 🕖 剩余少于 30 天	MEDIUM	高红雷	30	2026-04-06 16:00:00	2026-04-15 16:00:00	37	2026-04-12 09:19:58.582	2026-04-12 09:19:58.582	cmnilqigy0001qgboe6cn41zx
tdmnvjyy62vpkip	impmnofhciiuvc9ss	\N	培养皿翻转模块，旋转电机、夹爪、升降电机	阶段: 项目执行\n备注: 培养皿翻转模块，旋转电机、夹爪、升降电机\n状态: ✅ 已完成	MEDIUM	高红雷	100	2026-03-26 16:00:00	2026-03-27 16:00:00	38	2026-04-12 09:19:58.582	2026-04-12 09:19:58.582	cmnilqigy0003qgbor8dccnv4
tdmnvjyy63c47xm	impmnofhciiuvc9ss	\N	培养箱，采购、测绘、固定结构	阶段: 项目执行\n备注: 培养箱，采购、测绘、固定结构\n状态: 🕖 剩余少于 30 天	MEDIUM	高红雷	30	2026-04-01 16:00:00	2026-04-15 16:00:00	39	2026-04-12 09:19:58.583	2026-04-12 09:19:58.583	cmnilqigy0001qgboe6cn41zx
tdmnvjyy64ijye0	impmnofhciiuvc9ss	\N	高清相机，相机、镜头、电源线、网线	阶段: 项目执行\n备注: 高清相机，相机、镜头、电源线、网线\n状态: 🕖 剩余少于 30 天	MEDIUM	高红雷	30	2026-04-06 16:00:00	2026-04-15 16:00:00	40	2026-04-12 09:19:58.584	2026-04-12 09:19:58.584	cmnilqigy0001qgboe6cn41zx
tdmnvjyy64maluu	impmnofhciiuvc9ss	\N	机械臂	阶段: 项目执行\n备注: Franka机械臂，固定\n状态: 🕖 剩余少于 30 天	MEDIUM	高红雷	30	2026-04-12 16:00:00	2026-04-15 16:00:00	41	2026-04-12 09:19:58.584	2026-04-12 09:19:58.584	cmnilqigy0001qgboe6cn41zx
tdmnvjyy65s4be3	impmnofhciiuvc9ss	\N	Franka夹爪设计（无快换）	阶段: 项目执行\n备注: Franka夹爪设计（无快换）\n状态: 🕖 剩余少于 30 天	MEDIUM	高红雷	30	2026-04-12 16:00:00	2026-04-15 16:00:00	42	2026-04-12 09:19:58.585	2026-04-12 09:19:58.585	cmnilqigy0001qgboe6cn41zx
tdmnvjyy65itvlu	impmnofhciiuvc9ss	\N	夹取可达性，干涉排查	阶段: 项目执行\n备注: 夹取可达性，干涉排查\n状态: 🕖 剩余少于 30 天	MEDIUM	高红雷	30	2026-04-16 16:00:00	2026-04-19 16:00:00	43	2026-04-12 09:19:58.585	2026-04-12 09:19:58.585	cmnilqigy0001qgboe6cn41zx
tdmnvjyy66a308t	impmnofhciiuvc9ss	\N	整机设计	阶段: 项目执行\n备注: 全局视觉，高清相机*3，支架\n状态: 🕖 剩余少于 30 天	MEDIUM	高红雷	30	2026-04-20 16:00:00	2026-04-21 16:00:00	44	2026-04-12 09:19:58.586	2026-04-12 09:19:58.586	cmnilqigy0001qgboe6cn41zx
tdmnvjyy67n2g9k	impmnofhciiuvc9ss	\N	铝型材框架、桌板、辅件、装配、运费	阶段: 项目执行\n备注: 铝型材框架、桌板、辅件、装配、运费\n状态: 🕖 剩余少于 30 天	MEDIUM	高红雷	30	2026-04-22 16:00:00	2026-04-24 16:00:00	45	2026-04-12 09:19:58.587	2026-04-12 09:19:58.587	cmnilqigy0001qgboe6cn41zx
tdmnvjyy68qx0ti	impmnofhciiuvc9ss	\N	采购下单	阶段: 项目执行\n备注: BOM清单\n状态: 🕖 剩余少于 30 天	MEDIUM	高红雷	30	2026-04-26 16:00:00	2026-04-29 16:00:00	46	2026-04-12 09:19:58.588	2026-04-12 09:19:58.588	cmnilqigy0001qgboe6cn41zx
tdmnvjyy69b0lvs	impmnofhciiuvc9ss	\N	机械出图	阶段: 项目执行\n备注: 机械出图\n状态: 🕖 剩余少于 30 天	MEDIUM	高红雷	30	2026-04-26 16:00:00	2026-04-29 16:00:00	47	2026-04-12 09:19:58.589	2026-04-12 09:19:58.589	cmnilqigy0001qgboe6cn41zx
tdmnvjyy696seme	impmnofhciiuvc9ss	\N	外包加工件	阶段: 项目执行\n备注: 外包加工件\n状态: 🙂 时间宽裕	MEDIUM	高红雷	30	2026-04-30 16:00:00	2026-05-10 16:00:00	48	2026-04-12 09:19:58.589	2026-04-12 09:19:58.589	cmnilqigy0001qgboe6cn41zx
tdmnvjyy6aehmhh	impmnofhciiuvc9ss	\N	常规物料采购	阶段: 项目执行\n备注: 常规物料采购\n状态: 🕖 剩余少于 30 天	MEDIUM	高红雷	30	2026-04-20 16:00:00	2026-04-24 16:00:00	49	2026-04-12 09:19:58.59	2026-04-12 09:19:58.59	cmnilqigy0001qgboe6cn41zx
tdmnvjyy6agp70e	impmnofhciiuvc9ss	\N	结构装配测试	阶段: 项目执行\n备注: 硬件组装完成交付\n状态: 🙂 时间宽裕	MEDIUM	高红雷	30	2026-05-10 16:00:00	2026-05-14 16:00:00	50	2026-04-12 09:19:58.591	2026-04-12 09:19:58.591	cmnilqigy0001qgboe6cn41zx
tdmnvjyy6bxjjah	impmnofhciiuvc9ss	\N	计算机等设备	阶段: 项目执行\n备注: 中台计算机、流程和设备控制计算机、路由器、交换机等\n状态: ⌛️ 剩余少于 3 天\n类型: 执行项目	MEDIUM	张宗义, 武永禄, 姚文瑞	30	2026-03-04 16:00:00	2026-04-09 16:00:00	51	2026-04-12 09:19:58.591	2026-04-12 09:19:58.591	cmnilqigy0001qgboe6cn41zx
tdmnvjyy6cp1d56	impmnofhciiuvc9ss	\N	VLA方案	状态: ✅ 已完成\n类型: 执行项目	MEDIUM	黄谦	100	2026-03-17 16:00:00	2026-03-17 16:00:00	52	2026-04-12 09:19:58.593	2026-04-12 09:19:58.593	cmnilqigy0003qgbor8dccnv4
tdmnvjyy6ere54e	impmnofhciiuvc9ss	\N	结构和电气装配	阶段: 项目执行\n备注: 结构和电气装配\n状态: 🕖 剩余少于 30 天	MEDIUM	武永禄, 任鹏飞	30	2026-04-12 16:00:00	2026-04-16 16:00:00	53	2026-04-12 09:19:58.594	2026-04-12 09:19:58.594	cmnilqigy0001qgboe6cn41zx
tdmnvjyy6edbtc7	impmnofhciiuvc9ss	\N	系统联调	阶段: 项目执行\n备注: 系统联调\n状态: 🕖 剩余少于 30 天	MEDIUM	武永禄, 王佐杰, 李雨辰	30	2026-04-19 16:00:00	2026-04-29 16:00:00	54	2026-04-12 09:19:58.594	2026-04-12 09:19:58.594	cmnilqigy0001qgboe6cn41zx
tdmnvjyy6f20qmn	impmnofhcjgt91tt6	\N	测试方案评审	阶段: 项目联合调试和内部验收\n备注: 分部门进行测试方案介绍\n状态: ✅ 已完成\n类型: 冲刺项目	URGENT	武永禄	100	\N	2026-03-12 16:00:00	55	2026-04-12 09:19:58.595	2026-04-12 09:19:58.595	cmnilqigy0003qgbor8dccnv4
tdmnvjyy6f2shlj	i24mntp0ylt1x7yp	\N	3月23日有项目检查，3月20日去完成设备启动和调试	备注: 3月23日有项目检查，3月20日去完成设备启动和调试\n状态: ✅ 已完成\n类型: 执行项目	MEDIUM	武永禄, 李雨辰	100	2026-03-15 16:00:00	2026-03-19 16:00:00	59	2026-04-12 09:19:58.595	2026-04-12 09:19:58.595	cmnilqigy0003qgbor8dccnv4
tdmnvjyy6ftp39v	i24mntp0yk9sez2g	\N	二十所支持	阶段: 项目执行\n备注: 可能会在四月出现突发项目，进行支持，目前安排是2个工程师\n状态: ❗已延期\n类型: 执行项目	MEDIUM	刘航	50	2026-03-31 16:00:00	2026-03-30 16:00:00	61	2026-04-12 09:19:58.595	2026-04-12 09:19:58.595	cmnilqigy0001qgboe6cn41zx
tdmnvjyy6gk9enu	impmnofhclru3fwh7	\N	一天收尾	状态: ✅ 已完成\n类型: 执行项目	MEDIUM	王佐杰	100	2026-03-15 16:00:00	2026-03-15 16:00:00	62	2026-04-12 09:19:58.596	2026-04-12 09:19:58.596	cmnilqigy0003qgbor8dccnv4
tdmnvjyy6gjyzhi	impmnofhcding7aab	\N	仪器交互测试开发	阶段: 项目联合调试和内部验收\n备注: XRD开关门流程、软件测试工作\n状态: ❗已延期\n类型: 冲刺项目	URGENT	高红雷, 刘航, 任鹏飞	50	\N	2026-03-24 16:00:00	63	2026-04-12 09:19:58.596	2026-04-12 09:19:58.596	cmnilqigy0001qgboe6cn41zx
tdmnvjyy6hxebrg	impmnofhcding7aab	\N	中台测试完成	阶段: 项目联合调试和内部验收\n备注: 中台数据接入并完成\n状态: 🕖 剩余少于 30 天\n类型: 冲刺项目	URGENT	姚文瑞, 刘航	30	2026-04-12 16:00:00	2026-04-22 16:00:00	64	2026-04-12 09:19:58.597	2026-04-12 09:19:58.597	cmnilqigy0001qgboe6cn41zx
tdmnvjyy6iiihfe	impmnofhcjgt91tt6	\N	方舱耗材测试	阶段: 项目执行\n状态: ❗已延期\n类型: 执行项目	MEDIUM	武永禄	50	\N	2026-02-12 16:00:00	65	2026-04-12 09:19:58.598	2026-04-12 09:19:58.598	cmnilqigy0001qgboe6cn41zx
tdmnvjyy6jex4tq	impmnofhcjgt91tt6	\N	内部综合测试完成	阶段: 项目联合调试和内部验收\n状态: ⌛️ 剩余少于 3 天\n类型: 冲刺项目	URGENT	武永禄, 李雨辰	30	2026-03-15 16:00:00	2026-04-09 16:00:00	66	2026-04-12 09:19:58.599	2026-04-12 09:19:58.599	cmnilqigy0001qgboe6cn41zx
tdmnvjyy6jifth7	impmnofhcjgt91tt6	\N	中台测试	阶段: 项目联合调试和内部验收\n备注: 对接小武\n状态: ⌛️ 剩余少于 3 天\n类型: 执行项目	MEDIUM	姚文瑞	30	2026-03-08 16:00:00	2026-04-09 16:00:00	67	2026-04-12 09:19:58.599	2026-04-12 09:19:58.599	cmnilqigy0001qgboe6cn41zx
tdmnvjyy6jn35ez	impmnofhcjgt91tt6	\N	内部验收	阶段: 项目联合调试和内部验收\n状态: 🕖 剩余少于 30 天\n类型: 里程碑	HIGH	武永禄	30	\N	2026-04-16 16:00:00	68	2026-04-12 09:19:58.599	2026-04-12 09:19:58.599	cmnixf1430004qgbo9tpsvca7
tdmnvjyy6k63ggz	impmnofhciiuvc9ss	\N	机器人测试	阶段: 项目联合调试和内部验收\n备注: 硬件交付，软件测试\n状态: 🕖 剩余少于 30 天\n类型: 里程碑	HIGH	刘航, 李雨辰	30	\N	2026-04-16 16:00:00	69	2026-04-12 09:19:58.6	2026-04-12 09:19:58.6	cmnixf1430004qgbo9tpsvca7
tdmnvjyy6kyydch	impmnofhciiuvc9ss	\N	中台开发测试	阶段: 项目联合调试和内部验收\n备注: 软件进入内部测试\n状态: 🕖 剩余少于 30 天\n类型: 里程碑	HIGH	姚文瑞	30	2026-04-22 16:00:00	2026-04-29 16:00:00	70	2026-04-12 09:19:58.6	2026-04-12 09:19:58.6	cmnixf1430004qgbo9tpsvca7
tdmnvjyy6ld5e5a	impmnofhciiuvc9ss	\N	VLA开发和测试	阶段: 项目执行\n备注: VLA的架构搭建和测试工作\n状态: ❗已延期	MEDIUM	\N	50	\N	\N	71	2026-04-12 09:19:58.601	2026-04-12 09:19:58.601	cmnilqigy0001qgboe6cn41zx
tdmnvjyy6lihymh	impmnofhciiuvc9ss	\N	设备交付用户	阶段: 项目现场部署和验收\n备注: 发货用户\n状态: ❗已延期\n类型: 里程碑	HIGH	武永禄	50	\N	\N	72	2026-04-12 09:19:58.601	2026-04-12 09:19:58.601	cmnixf1430004qgbo9tpsvca7
tdmnvjyy6lj6fc2	i23mntpx7qlemioe	\N	平蒸站视觉标定与整体测试	状态: ✅ 已完成	MEDIUM	王佐杰	100	2026-03-22 16:00:00	2026-03-24 16:00:00	76	2026-04-12 09:19:58.601	2026-04-12 09:19:58.601	cmnilqigy0003qgbor8dccnv4
tdmnvjyy6m0zum5	i23mntpx7qlemioe	\N	防化恢复与测试	备注: 整体功能恢复，平蒸站机械臂和夹爪相机拆装后需要重新标定给测试\n状态: ✅ 已完成	MEDIUM	刘航, 王佐杰	100	2026-03-18 16:00:00	2026-03-19 16:00:00	77	2026-04-12 09:19:58.602	2026-04-12 09:19:58.602	cmnilqigy0003qgbor8dccnv4
tdmnvjyy6m2v083	i24mntp0yk9sez2g	\N	定位功能	状态: ✅ 已完成\n类型: 执行项目	MEDIUM	黄谦	100	2026-03-18 16:00:00	2026-03-19 16:00:00	82	2026-04-12 09:19:58.602	2026-04-12 09:19:58.602	cmnilqigy0003qgbor8dccnv4
tdmnvjyy6nq7u25	impmnofhcding7aab	\N	开关门电机基础测试	阶段: 项目执行\n状态: ✅ 已完成\n类型: 执行项目	MEDIUM	刘航	100	2026-03-23 16:00:00	2026-03-23 16:00:00	83	2026-04-12 09:19:58.603	2026-04-12 09:19:58.603	cmnilqigy0003qgbor8dccnv4
tdmnvjyy6nn6hyt	impmnofhcding7aab	\N	AGV返修	阶段: 项目执行\n备注: 跟进\n状态: ✅ 已完成\n类型: 执行项目	MEDIUM	刘航	100	2026-03-17 16:00:00	2026-03-26 16:00:00	84	2026-04-12 09:19:58.603	2026-04-12 09:19:58.603	cmnilqigy0003qgbor8dccnv4
tdmnvjyy6nb7np3	impmnofhcding7aab	\N	开关门电机驱动开发测试	阶段: 项目执行\n备注: 开关门电机驱动开发测试\n状态: ✅ 已完成\n类型: 执行项目	MEDIUM	王佐杰	100	2026-03-30 16:00:00	2026-03-31 16:00:00	85	2026-04-12 09:19:58.603	2026-04-12 09:19:58.603	cmnilqigy0003qgbor8dccnv4
tdmnvjyy6pt6p1u	impmnofhcding7aab	\N	行架任务流程编写与测试	阶段: 项目执行\n备注: 优先测试基础功能可用性，确定没有硬件问题，放在开关门之前做\n状态: ❗已延期\n类型: 执行项目	MEDIUM	王佐杰	50	2026-04-01 16:00:00	2026-04-02 16:00:00	86	2026-04-12 09:19:58.605	2026-04-12 09:19:58.605	cmnilqigy0001qgboe6cn41zx
tdmnvjyy6qpl6dy	impmnofhcding7aab	\N	物理所现场部署	阶段: 项目现场部署和验收\n备注: 送货样品台\n状态: ✅ 已完成\n类型: 里程碑	HIGH	武永禄	100	\N	2026-04-06 16:00:00	87	2026-04-12 09:19:58.606	2026-04-12 09:19:58.606	cmnilqigy0003qgbor8dccnv4
tdmnvjyy6r28plv	impmnofhcding7aab	\N	物理所现场部署执行	阶段: 项目现场部署和验收\n备注: 现场执行和部署\n状态: 🕖 剩余少于 30 天\n类型: 冲刺项目	URGENT	武永禄, 刘航, 王佐杰	30	2026-04-06 16:00:00	2026-04-16 16:00:00	88	2026-04-12 09:19:58.607	2026-04-12 09:19:58.607	cmnilqigy0001qgboe6cn41zx
tdmnvjyy6rp52dd	impmnofhcding7aab	\N	稳定性测试	阶段: 项目现场部署和验收\n状态: 🕖 剩余少于 30 天\n类型: 冲刺项目	URGENT	刘航, 武永禄	30	2026-04-14 16:00:00	2026-04-19 16:00:00	89	2026-04-12 09:19:58.607	2026-04-12 09:19:58.607	cmnilqigy0001qgboe6cn41zx
tdmnvjyy6rm52uj	i23mntpx7qlemioe	\N	功能展示	状态: ✅ 已完成\n类型: 执行项目	MEDIUM	刘航, 王佐杰	100	2026-03-29 16:00:00	2026-03-29 16:00:00	90	2026-04-12 09:19:58.608	2026-04-12 09:19:58.608	cmnilqigy0003qgbor8dccnv4
tdmnvjyy6t9qkdw	i24mntp0yk9sez2g	\N	通信详细方案与初步规划	阶段: 项目执行\n备注: 先做中等细致方案，等待开始。目前方案已出待完善\n状态: ✅ 已完成\n类型: 执行项目	MEDIUM	黄谦	100	2026-03-26 16:00:00	2026-03-29 16:00:00	91	2026-04-12 09:19:58.609	2026-04-12 09:19:58.609	cmnilqigy0003qgbor8dccnv4
tdmnvjyy6t43qyi	i24mntp0yk9sez2g	\N	多机功能明确与开发	备注: f初步方案刘航出具，三人讨论，王薇确认，黄谦近期负责开发推进\n状态: ⌛️ 剩余少于 3 天\n类型: 执行项目	MEDIUM	刘航, 黄谦, 王佐杰, 王薇	30	2026-03-29 16:00:00	2026-04-09 16:00:00	92	2026-04-12 09:19:58.609	2026-04-12 09:19:58.609	cmnilqigy0001qgboe6cn41zx
tdmnvjyy6ubjpvh	impmnofhcding7aab	\N	AMR安全性方案及开发	阶段: 项目执行\n备注: 方案已完成，优先完成取放操作，部分核心安全性同时保证完成\n状态: ❗已延期\n类型: 执行项目	MEDIUM	刘航	50	2026-03-30 16:00:00	2026-04-02 16:00:00	93	2026-04-12 09:19:58.61	2026-04-12 09:19:58.61	cmnilqigy0001qgboe6cn41zx
tdmnvjyy6vaw0q8	impmnofhcding7aab	\N	未命名任务	状态: ❗已延期	MEDIUM	\N	50	\N	\N	97	2026-04-12 09:19:58.611	2026-04-12 09:19:58.611	cmnilqigy0001qgboe6cn41zx
td2mnvk7tmvd43qv	proj_rd_software	\N	AI赋能方案计划与实施尝试	阶段: 项目执行\n备注: 技术实现路径已具备，准备进入需求问题经验收集阶段\n状态: ✅ 已完成	MEDIUM	刘航, 姚文瑞, 王薇	100	2026-02-24 16:00:00	2026-04-29 16:00:00	18	2026-04-12 09:26:52.611	2026-04-12 09:26:52.611	cmnilqigy0003qgbor8dccnv4
td2mnvk7tn4dawx0	proj_rd_upper	\N	严格标准版固定	阶段: 项目执行\n备注: 看时间插入\n状态: 🕖 剩余少于 30 天	MEDIUM	刘航	30	\N	2026-04-29 16:00:00	21	2026-04-12 09:26:52.62	2026-04-12 09:26:52.62	cmnilqigy0001qgboe6cn41zx
td2mnvk7tn67lol3	proj_rd_software	\N	26年各业务方向软件研发方向规划更新	阶段: 项目执行\n备注: 调整25年研发规划\n低优顺延\n状态: ❗已延期	MEDIUM	刘航	30	2026-03-04 16:00:00	2026-04-02 16:00:00	23	2026-04-12 09:26:52.621	2026-04-12 09:26:52.621	cmnilqigy0001qgboe6cn41zx
td2mnvk7tn7jdb11	proj_rd_software	\N	售后表单提交系统	阶段: 项目启动对接\n状态: ✅ 已完成	MEDIUM	姚文瑞	100	2026-03-15 16:00:00	2026-03-27 16:00:00	30	2026-04-12 09:26:52.623	2026-04-12 09:26:52.623	cmnilqigy0003qgbor8dccnv4
td2mnvk7tn83kuuv	proj_rd_software	\N	方案实施	备注: 开始准备框架部署\n状态: ❗已延期	MEDIUM	杨飞潺, 王薇	30	2026-03-08 16:00:00	2026-03-30 16:00:00	56	2026-04-12 09:26:52.624	2026-04-12 09:26:52.624	cmnilqigy0001qgboe6cn41zx
td2mnvk7tn9hyaeh	proj_rd_software	\N	数采设备使用与VLA方案尝试+松灵机械臂测试	备注: 暂时结掉，等有时间再继续\n1.数据采集、数据格式转换、训练流程跑通；\n2.推理时下发点位、夹爪运动跑通；\n3.卡在nero机械臂，在很舒服的姿态也基本无法通过movep运动，基本确认是官方sdk的逆解器有问题。\n\n最终成果：由于机械臂无法运动，手动拖拽机械臂至理应夹取点位，夹爪能够自动夹取；再手动拖拽机械臂至理应松爪点位，机械臂能够自动松\n状态: ✅ 已完成	MEDIUM	黄谦	100	2026-03-10 16:00:00	2026-03-12 16:00:00	57	2026-04-12 09:26:52.625	2026-04-12 09:26:52.625	cmnilqigy0003qgbor8dccnv4
td2mnvk7tnad1cbp	proj_sales_2026	\N	和飞潺去国科大完成松灵支持	备注: 和飞潺去国科大完成松灵支持\n状态: ✅ 已完成	MEDIUM	黄谦	100	2026-03-15 16:00:00	2026-03-15 16:00:00	58	2026-04-12 09:26:52.626	2026-04-12 09:26:52.626	cmnilqigy0003qgbor8dccnv4
td2mnvk7tndip9t9	proj_rd_upper	\N	完成第一轮研发新品讨论，并且确定调研内容和目标	备注: 完成第一轮研发新品讨论，并且确定调研内容和目标\n状态: ✅ 已完成	HIGH	张宗义, 武永禄, 杨飞潺, 王薇	100	2026-03-15 16:00:00	2026-03-16 16:00:00	60	2026-04-12 09:26:52.629	2026-04-12 09:26:52.629	cmnilqigy0003qgbor8dccnv4
td2mnvk7tne94gg1	proj_rd_upper	\N	完成整体研发进度安排	备注: 完成整体研发进度安排\n状态: ❗已延期	MEDIUM	张宗义	30	\N	2026-03-30 16:00:00	73	2026-04-12 09:26:52.63	2026-04-12 09:26:52.63	cmnilqigy0001qgboe6cn41zx
td2mnvk7tnfnm2af	proj_rd_upper	\N	其他开源硬件选择	备注: 其他开源硬件选择\n状态: ❗已延期	HIGH	杨飞潺	30	\N	2026-04-02 16:00:00	74	2026-04-12 09:26:52.631	2026-04-12 09:26:52.631	cmnixf1430004qgbo9tpsvca7
td2mnvk7tng375qx	proj_rd_upper	\N	提供一款更小尺寸的booster -mona的尺寸给符总（结构要求）	备注: 提供一款更小尺寸的booster -mona的尺寸给符总（结构要求）\n状态: ❗已延期	MEDIUM	张宗义	30	\N	2026-03-27 16:00:00	75	2026-04-12 09:26:52.631	2026-04-12 09:26:52.631	cmnilqigy0001qgboe6cn41zx
td2mnvk7tngog2jg	proj_sales_2026	\N	国电检测产品展示	状态: ✅ 已完成	MEDIUM	刘航	100	\N	\N	78	2026-04-12 09:26:52.632	2026-04-12 09:26:52.632	cmnilqigy0003qgbor8dccnv4
td2mnvk7tnh3ovhr	proj_sales_2026	\N	招聘会	状态: ✅ 已完成	MEDIUM	黄谦	100	2026-03-24 16:00:00	2026-03-24 16:00:00	79	2026-04-12 09:26:52.632	2026-04-12 09:26:52.632	cmnilqigy0003qgbor8dccnv4
td2mnvk7tnhq9yoy	proj_rd_software	\N	VLA一阶段方案尝试	备注: 近期需求增多，南科大项目明确需求，优先级提高\n松灵机械臂不好做，暂时搁置，使用franka尝试\n状态: ✅ 已完成	MEDIUM	黄谦	100	2026-03-24 16:00:00	2026-03-26 16:00:00	80	2026-04-12 09:26:52.633	2026-04-12 09:26:52.633	cmnilqigy0003qgbor8dccnv4
td2mnvk7tni0xgbf	proj_sales_2026	\N	客户接待，产品功能准备	备注: 部分时间\n状态: ✅ 已完成	MEDIUM	刘航, 黄谦	100	2026-03-22 16:00:00	2026-03-23 16:00:00	81	2026-04-12 09:26:52.633	2026-04-12 09:26:52.633	cmnilqigy0003qgbor8dccnv4
td2mnvk7tni29y0p	proj_aftersales_2026	\N	南京工程老版上装	备注: 南京工程老版上装\n状态: ❗已延期	MEDIUM	\N	30	\N	\N	94	2026-04-12 09:26:52.634	2026-04-12 09:26:52.634	cmnilqigy0001qgboe6cn41zx
td2mnvk7tnjc51sw	proj_sales_2026	\N	limo 样机	状态: ✅ 已完成	MEDIUM	\N	100	\N	\N	95	2026-04-12 09:26:52.634	2026-04-12 09:26:52.634	cmnilqigy0003qgbor8dccnv4
td2mnvk7tnjmk01p	proj_rd_powder	\N	市场调研	备注: 市场调研\n状态: ✅ 已完成	MEDIUM	杨飞潺	100	\N	\N	96	2026-04-12 09:26:52.635	2026-04-12 09:26:52.635	cmnilqigy0003qgbor8dccnv4
cmnwkqsc20000n9bos0rdacjk	proj_aftersales_2026	\N	天津中德	\N	MEDIUM	\N	0	2026-04-12 16:00:00	\N	0	2026-04-13 02:29:23.57	2026-04-13 02:29:23.57	cmnilqigy0001qgboe6cn41zx
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, email, name, password, role, created_at, updated_at) FROM stdin;
admin001	vivian.iwork@iqr-robot.com	Vivian	$2b$10$Uzqq3U7D5AqjxmtCH/2ilOHP.rrdrM3QmewI47WndMeRzXkCh/1VK	ADMIN	2026-04-12 09:46:22.17	2026-04-12 09:46:22.17
\.


--
-- Data for Name: weekly_report_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.weekly_report_items (id, report_id, project_id, current_work, next_week_plan, risk_level, risk_notes, stats_json, project_name) FROM stdin;
cmnn4dg1e0000ndboympeg4wt	cmnk0iuzw0006atbo78nxyjse	\N	[]	[]	NORMAL	\N	{}	部门协调工作
cmnn8klz70004ndbom6y5pmql	cmnn4gg850001ndboc38nnvey	\N	[]	[]	NORMAL	\N	{}	售后项目
cmnwktohm0002n9boyjczdyz3	cmnwktohj0001n9bolnkb5mdd	impmnofhcfeg1ij4n	[{"content":"已完成：现场设备调试","source":"system"}]	[{"content":"按计划推进各项任务","source":"system"}]	NORMAL	\N	{"total":1,"completed":1,"inProgress":0,"overdue":0,"approachingDeadline":0,"engineerWorkload":{}}	\N
cmnwktohm0003n9boupcmb3b9	cmnwktohj0001n9bolnkb5mdd	i24mntp0yk9sez2g	[{"content":"[进行中] 对已完成新部署简化功能进行测试（黄谦, 刘航） 进度50%","source":"system"},{"content":"[进行中] 多机验收简化方案进一步完善确认（刘航） 进度50%","source":"system"},{"content":"[进行中] 二十所支持（刘航） 进度50%","source":"system"},{"content":"[进行中] 多机功能明确与开发（刘航, 黄谦, 王佐杰, 王薇） 进度30%","source":"system"},{"content":"已完成：定位功能、通信详细方案与初步规划","source":"system"}]	[{"content":"[逾期10天] 对已完成新部署简化功能进行测试（黄谦, 刘航） — 需尽快完成","source":"system"},{"content":"[逾期14天] 多机验收简化方案进一步完善确认（刘航） — 需尽快完成","source":"system"},{"content":"[逾期13天] 二十所支持（刘航） — 需尽快完成","source":"system"},{"content":"[逾期3天] 多机功能明确与开发（刘航, 黄谦, 王佐杰, 王薇） — 需尽快完成","source":"system"}]	CRITICAL	「多机验收简化方案进一步完善确认」已逾期14天（超过2周）	{"total":6,"completed":2,"inProgress":4,"overdue":4,"approachingDeadline":0,"engineerWorkload":{"黄谦, 刘航":1,"刘航":6,"刘航, 黄谦, 王佐杰, 王薇":1}}	\N
cmnwktohm0004n9botlm06ua8	cmnwktohj0001n9bolnkb5mdd	i23mntpx7qlemioe	[{"content":"已完成：机械臂故障测试、平蒸站视觉标定与整体测试、防化恢复与测试、功能展示","source":"system"}]	[{"content":"按计划推进各项任务","source":"system"}]	NORMAL	\N	{"total":4,"completed":4,"inProgress":0,"overdue":0,"approachingDeadline":0,"engineerWorkload":{"刘航":6,"王佐杰":1}}	\N
cmnwktohm0005n9boxro49gw1	cmnwktohj0001n9bolnkb5mdd	impmnofhchdjtejmd	[{"content":"暂无任务","source":"system"}]	[{"content":"按计划推进各项任务","source":"system"}]	NORMAL	\N	{"total":0,"completed":0,"inProgress":0,"overdue":0,"approachingDeadline":0,"engineerWorkload":{}}	\N
cmnwktohm0006n9borzmaea86	cmnwktohj0001n9bolnkb5mdd	impmnofhciesfbvli	[{"content":"暂无任务","source":"system"}]	[{"content":"按计划推进各项任务","source":"system"}]	NORMAL	\N	{"total":0,"completed":0,"inProgress":0,"overdue":0,"approachingDeadline":0,"engineerWorkload":{}}	\N
cmnwktohm0007n9bo5rd9m9wp	cmnwktohj0001n9bolnkb5mdd	proj_sales_2026	[{"content":"已完成：和飞潺去国科大完成松灵支持、国电检测产品展示、招聘会、客户接待，产品功能准备、limo 样机","source":"system"}]	[{"content":"按计划推进各项任务","source":"system"}]	NORMAL	\N	{"total":5,"completed":5,"inProgress":0,"overdue":0,"approachingDeadline":0,"engineerWorkload":{"刘航":6}}	\N
cmnwktohm0008n9bo6xbp4nyl	cmnwktohj0001n9bolnkb5mdd	proj_aftersales_2026	[{"content":"[进行中] 南京工程老版上装 进度30%","source":"system"},{"content":"[进行中] 天津中德","source":"system"}]	[{"content":"南京工程老版上装 — 持续推进","source":"system"},{"content":"天津中德 — 持续推进","source":"system"}]	NORMAL	\N	{"total":2,"completed":0,"inProgress":2,"overdue":0,"approachingDeadline":0,"engineerWorkload":{}}	\N
cmnwktohn0009n9bozwpjxrso	cmnwktohj0001n9bolnkb5mdd	proj_rd_powder	[{"content":"已完成：市场调研","source":"system"}]	[{"content":"按计划推进各项任务","source":"system"}]	NORMAL	\N	{"total":1,"completed":1,"inProgress":0,"overdue":0,"approachingDeadline":0,"engineerWorkload":{"杨飞潺":1}}	\N
cmnwktohn000an9bolt4j35ea	cmnwktohj0001n9bolnkb5mdd	proj_rd_upper	[{"content":"[进行中] 严格标准版固定（刘航） 进度30%","source":"system"},{"content":"[进行中] 完成整体研发进度安排（张宗义） 进度30%","source":"system"},{"content":"[里程碑] 其他开源硬件选择（杨飞潺） 进度30%","source":"system"},{"content":"[进行中] 提供一款更小尺寸的booster -mona的尺寸给符总（结构要求）（张宗义） 进度30%","source":"system"},{"content":"已完成：完成第一轮研发新品讨论，并且确定调研内容和目标","source":"system"}]	[{"content":"严格标准版固定（刘航） — 持续推进","source":"system"},{"content":"[逾期13天] 完成整体研发进度安排（张宗义） — 需尽快完成","source":"system"},{"content":"[逾期10天] 其他开源硬件选择（杨飞潺） — 需尽快完成","source":"system"},{"content":"[逾期16天] 提供一款更小尺寸的booster -mona的尺寸给符总（结构要求）（张宗义） — 需尽快完成","source":"system"}]	CRITICAL	「提供一款更小尺寸的booster -mona的尺寸给符总（结构要求）」已逾期16天（超过2周）	{"total":5,"completed":1,"inProgress":4,"overdue":3,"approachingDeadline":0,"engineerWorkload":{"刘航":6,"张宗义":2,"杨飞潺":1}}	\N
cmnwktohn000bn9boa421iak6	cmnwktohj0001n9bolnkb5mdd	proj_rd_software	[{"content":"[进行中] 26年各业务方向软件研发方向规划更新（刘航） 进度30%","source":"system"},{"content":"[进行中] 方案实施（杨飞潺, 王薇） 进度30%","source":"system"},{"content":"已完成：AI赋能方案计划与实施尝试、售后表单提交系统、数采设备使用与VLA方案尝试+松灵机械臂测试、VLA一阶段方案尝试","source":"system"}]	[{"content":"[逾期10天] 26年各业务方向软件研发方向规划更新（刘航） — 需尽快完成","source":"system"},{"content":"[逾期13天] 方案实施（杨飞潺, 王薇） — 需尽快完成","source":"system"}]	WARNING	「26年各业务方向软件研发方向规划更新」已逾期10天\n「方案实施」已逾期13天	{"total":6,"completed":4,"inProgress":2,"overdue":2,"approachingDeadline":0,"engineerWorkload":{"刘航":6,"杨飞潺, 王薇":1,"姚文瑞":4}}	\N
cmnwktohn000cn9bogf7858ta	cmnwktohj0001n9bolnkb5mdd	impmnofhclru3fwh7	[{"content":"已完成：调试+使用说明、米文返场修、一天收尾","source":"system"}]	[{"content":"按计划推进各项任务","source":"system"}]	NORMAL	\N	{"total":3,"completed":3,"inProgress":0,"overdue":0,"approachingDeadline":0,"engineerWorkload":{"王佐杰":1}}	\N
cmnwktohn000dn9boi2dhzkhp	cmnwktohj0001n9bolnkb5mdd	impmnofhcding7aab	[{"content":"[进行中] 第三方测试对接（姚文瑞） 进度50%","source":"system"},{"content":"[进行中] 样品库和移动机器人测试（刘航） 进度50%","source":"system"},{"content":"[进行中] 内部综合测试完成（武永禄） 进度50%","source":"system"},{"content":"[进行中] 仪器交互测试开发（高红雷, 刘航, 任鹏飞） 进度50%","source":"system"},{"content":"[进行中] 中台测试完成（姚文瑞, 刘航） 进度30%","source":"system"},{"content":"[进行中] 行架任务流程编写与测试（王佐杰） 进度50%","source":"system"},{"content":"[进行中] 物理所现场部署执行（武永禄, 刘航, 王佐杰） 进度30%","source":"system"},{"content":"[进行中] 稳定性测试（刘航, 武永禄） 进度30%","source":"system"},{"content":"[进行中] AMR安全性方案及开发（刘航） 进度50%","source":"system"},{"content":"[进行中] 未命名任务 进度50%","source":"system"},{"content":"已完成：梅卡曼德真实物料操作测试、测试方案评审、测试具体流程方法、物理所项目部署、测试安排、3月10日 硬件全部到齐、项目进入综合调试、开关门电机基础测试、AGV返修、开关门电机驱动开发测试、物理所现场部署","source":"system"}]	[{"content":"[截止2026/4/23] 中台测试完成（姚文瑞, 刘航） — 需重点推进","source":"system"},{"content":"[截止2026/4/17] 物理所现场部署执行（武永禄, 刘航, 王佐杰） — 需重点推进","source":"system"},{"content":"[截止2026/4/20] 稳定性测试（刘航, 武永禄） — 需重点推进","source":"system"},{"content":"未命名任务 — 持续推进","source":"system"},{"content":"[逾期29天] 第三方测试对接（姚文瑞） — 需尽快完成","source":"system"},{"content":"[逾期4天] 样品库和移动机器人测试（刘航） — 需尽快完成","source":"system"},{"content":"[逾期4天] 内部综合测试完成（武永禄） — 需尽快完成","source":"system"},{"content":"[逾期19天] 仪器交互测试开发（高红雷, 刘航, 任鹏飞） — 需尽快完成","source":"system"},{"content":"[逾期10天] 行架任务流程编写与测试（王佐杰） — 需尽快完成","source":"system"},{"content":"[逾期10天] AMR安全性方案及开发（刘航） — 需尽快完成","source":"system"}]	CRITICAL	「第三方测试对接」已逾期29天（超过2周）\n「仪器交互测试开发」已逾期19天（超过2周）	{"total":20,"completed":10,"inProgress":10,"overdue":6,"approachingDeadline":3,"engineerWorkload":{"刘航":6,"张宗义":2,"姚文瑞":4,"武永禄":4,"高红雷, 刘航, 任鹏飞":1,"姚文瑞, 刘航":1,"王佐杰":1,"武永禄, 刘航, 王佐杰":1,"刘航, 武永禄":1}}	\N
cmnwktohn000en9bo0qibiy8q	cmnwktohj0001n9bolnkb5mdd	impmnofhciqqhscfr	[{"content":"已完成：客户提出问题修复、单车避障功能优化测试，使用ranger测试、MPC控制器总结、客户测试后的二轮修复、现场部署调试","source":"system"}]	[{"content":"按计划推进各项任务","source":"system"}]	NORMAL	\N	{"total":5,"completed":5,"inProgress":0,"overdue":0,"approachingDeadline":0,"engineerWorkload":{"王佐杰":1}}	\N
cmnwktohn000fn9boell0438d	cmnwktohj0001n9bolnkb5mdd	impmnofhcjgt91tt6	[{"content":"[进行中] 方舱耗材测试（武永禄） 进度50%","source":"system"},{"content":"[进行中] 内部综合测试完成（武永禄, 李雨辰） 进度30%","source":"system"},{"content":"[进行中] 中台测试（姚文瑞） 进度30%","source":"system"},{"content":"[里程碑] 内部验收（武永禄） 进度30%","source":"system"},{"content":"已完成：硬件调试、内部验收方案评审、测试方案评审","source":"system"}]	[{"content":"[截止2026/4/17] 内部验收（武永禄） — 需重点推进","source":"system"},{"content":"[逾期59天] 方舱耗材测试（武永禄） — 需尽快完成","source":"system"},{"content":"[逾期3天] 内部综合测试完成（武永禄, 李雨辰） — 需尽快完成","source":"system"},{"content":"[逾期3天] 中台测试（姚文瑞） — 需尽快完成","source":"system"}]	CRITICAL	「方舱耗材测试」已逾期59天（超过2周）\n「内部验收」即将到期，负责人武永禄同时有4个任务在并行	{"total":7,"completed":3,"inProgress":4,"overdue":3,"approachingDeadline":1,"engineerWorkload":{"姚文瑞":4,"武永禄":4,"武永禄, 李雨辰":1}}	\N
cmnwktohn000gn9bo9ewcwsda	cmnwktohj0001n9bolnkb5mdd	impmnofhch6nny9l9	[{"content":"暂无任务","source":"system"}]	[{"content":"按计划推进各项任务","source":"system"}]	NORMAL	\N	{"total":0,"completed":0,"inProgress":0,"overdue":0,"approachingDeadline":0,"engineerWorkload":{}}	\N
cmnwktohn000hn9boouurxl77	cmnwktohj0001n9bolnkb5mdd	impmnofhchabwg9wz	[{"content":"暂无任务","source":"system"}]	[{"content":"按计划推进各项任务","source":"system"}]	NORMAL	\N	{"total":0,"completed":0,"inProgress":0,"overdue":0,"approachingDeadline":0,"engineerWorkload":{}}	\N
cmnwktohn000in9bowvv3haqz	cmnwktohj0001n9bolnkb5mdd	impmnofhchccvubb2	[{"content":"暂无任务","source":"system"}]	[{"content":"按计划推进各项任务","source":"system"}]	NORMAL	\N	{"total":0,"completed":0,"inProgress":0,"overdue":0,"approachingDeadline":0,"engineerWorkload":{}}	\N
cmnwktohn000jn9bol2a8g996	cmnwktohj0001n9bolnkb5mdd	impmnofhciiuvc9ss	[{"content":"[进行中] 软件方案评审（姚文瑞） 进度50%","source":"system"},{"content":"[进行中] 扫码模块（高红雷） 进度30%","source":"system"},{"content":"[进行中] 离心机，采购、测绘、固定结构（高红雷） 进度30%","source":"system"},{"content":"[进行中] 移液模组，大肯桁架（加液、移液器、开盖），移液工作位置（高红雷） 进度30%","source":"system"},{"content":"[进行中] 涂布模块，结构、高温消毒、涂布工具（高红雷） 进度30%","source":"system"},{"content":"[进行中] 培养箱，采购、测绘、固定结构（高红雷） 进度30%","source":"system"},{"content":"[进行中] 高清相机，相机、镜头、电源线、网线（高红雷） 进度30%","source":"system"},{"content":"[进行中] 机械臂（高红雷） 进度30%","source":"system"},{"content":"[进行中] Franka夹爪设计（无快换）（高红雷） 进度30%","source":"system"},{"content":"[进行中] 夹取可达性，干涉排查（高红雷） 进度30%","source":"system"},{"content":"[进行中] 整机设计（高红雷） 进度30%","source":"system"},{"content":"[进行中] 铝型材框架、桌板、辅件、装配、运费（高红雷） 进度30%","source":"system"},{"content":"[进行中] 采购下单（高红雷） 进度30%","source":"system"},{"content":"[进行中] 机械出图（高红雷） 进度30%","source":"system"},{"content":"[进行中] 外包加工件（高红雷） 进度30%","source":"system"},{"content":"[进行中] 常规物料采购（高红雷） 进度30%","source":"system"},{"content":"[进行中] 结构装配测试（高红雷） 进度30%","source":"system"},{"content":"[进行中] 计算机等设备（张宗义, 武永禄, 姚文瑞） 进度30%","source":"system"},{"content":"[进行中] 结构和电气装配（武永禄, 任鹏飞） 进度30%","source":"system"},{"content":"[进行中] 系统联调（武永禄, 王佐杰, 李雨辰） 进度30%","source":"system"},{"content":"[里程碑] 机器人测试（刘航, 李雨辰） 进度30%","source":"system"},{"content":"[里程碑] 中台开发测试（姚文瑞） 进度30%","source":"system"},{"content":"[进行中] VLA开发和测试 进度50%","source":"system"},{"content":"[里程碑] 设备交付用户（武永禄） 进度50%","source":"system"},{"content":"已完成：南科大项目的BOM/安排、项目启动会、机器人执行方案评审、项目对接、结构设计、涡旋混匀仪、结构、自动化适配修改、培养皿翻转模块，旋转电机、夹爪、升降电机、VLA方案","source":"system"}]	[{"content":"[截止2026/4/16] 扫码模块（高红雷） — 需重点推进","source":"system"},{"content":"[截止2026/4/16] 离心机，采购、测绘、固定结构（高红雷） — 需重点推进","source":"system"},{"content":"[截止2026/4/16] 移液模组，大肯桁架（加液、移液器、开盖），移液工作位置（高红雷） — 需重点推进","source":"system"},{"content":"[截止2026/4/16] 涂布模块，结构、高温消毒、涂布工具（高红雷） — 需重点推进","source":"system"},{"content":"[截止2026/4/16] 培养箱，采购、测绘、固定结构（高红雷） — 需重点推进","source":"system"},{"content":"[截止2026/4/16] 高清相机，相机、镜头、电源线、网线（高红雷） — 需重点推进","source":"system"},{"content":"[截止2026/4/16] 机械臂（高红雷） — 需重点推进","source":"system"},{"content":"[截止2026/4/16] Franka夹爪设计（无快换）（高红雷） — 需重点推进","source":"system"},{"content":"[截止2026/4/20] 夹取可达性，干涉排查（高红雷） — 需重点推进","source":"system"},{"content":"[截止2026/4/22] 整机设计（高红雷） — 需重点推进","source":"system"},{"content":"[截止2026/4/25] 铝型材框架、桌板、辅件、装配、运费（高红雷） — 需重点推进","source":"system"},{"content":"[截止2026/4/25] 常规物料采购（高红雷） — 需重点推进","source":"system"},{"content":"[截止2026/4/17] 结构和电气装配（武永禄, 任鹏飞） — 需重点推进","source":"system"},{"content":"[截止2026/4/17] 机器人测试（刘航, 李雨辰） — 需重点推进","source":"system"},{"content":"采购下单（高红雷） — 持续推进","source":"system"},{"content":"机械出图（高红雷） — 持续推进","source":"system"},{"content":"外包加工件（高红雷） — 持续推进","source":"system"},{"content":"结构装配测试（高红雷） — 持续推进","source":"system"},{"content":"系统联调（武永禄, 王佐杰, 李雨辰） — 持续推进","source":"system"},{"content":"[逾期31天] 软件方案评审（姚文瑞） — 需尽快完成","source":"system"},{"content":"[逾期3天] 计算机等设备（张宗义, 武永禄, 姚文瑞） — 需尽快完成","source":"system"}]	CRITICAL	「软件方案评审」已逾期31天（超过2周）\n「扫码模块」即将到期，负责人高红雷同时有16个任务在并行\n「离心机，采购、测绘、固定结构」即将到期，负责人高红雷同时有16个任务在并行\n「移液模组，大肯桁架（加液、移液器、开盖），移液工作位置」即将到期，负责人高红雷同时有16个任务在并行\n「涂布模块，结构、高温消毒、涂布工具」即将到期，负责人高红雷同时有16个任务在并行\n「培养箱，采购、测绘、固定结构」即将到期，负责人高红雷同时有16个任务在并行\n「高清相机，相机、镜头、电源线、网线」即将到期，负责人高红雷同时有16个任务在并行\n「机械臂」即将到期，负责人高红雷同时有16个任务在并行\n「Franka夹爪设计（无快换）」即将到期，负责人高红雷同时有16个任务在并行\n「夹取可达性，干涉排查」即将到期，负责人高红雷同时有16个任务在并行\n「整机设计」即将到期，负责人高红雷同时有16个任务在并行\n「铝型材框架、桌板、辅件、装配、运费」即将到期，负责人高红雷同时有16个任务在并行\n「常规物料采购」即将到期，负责人高红雷同时有16个任务在并行	{"total":32,"completed":8,"inProgress":24,"overdue":2,"approachingDeadline":14,"engineerWorkload":{"刘航":6,"张宗义":2,"姚文瑞":4,"武永禄":4,"高红雷":16,"张宗义, 武永禄, 姚文瑞":1,"武永禄, 任鹏飞":1,"武永禄, 王佐杰, 李雨辰":1,"刘航, 李雨辰":1}}	\N
cmnwktohn000kn9bo70kx7wqb	cmnwktohj0001n9bolnkb5mdd	i24mntp0ylt1x7yp	[{"content":"已完成：3月23日有项目检查，3月20日去完成设备启动和调试","source":"system"}]	[{"content":"按计划推进各项任务","source":"system"}]	NORMAL	\N	{"total":1,"completed":1,"inProgress":0,"overdue":0,"approachingDeadline":0,"engineerWorkload":{"武永禄, 李雨辰":1}}	\N
\.


--
-- Data for Name: weekly_reports; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.weekly_reports (id, week_start, week_end, notes, generated_at, updated_at) FROM stdin;
cmnk0iuzw0006atbo78nxyjse	2026-03-29 16:00:00	2026-04-05 15:59:59.999	\N	2026-04-04 07:30:07.34	2026-04-04 07:30:07.34
cmnn4gg850001ndboc38nnvey	2026-04-05 16:00:00	2026-04-12 15:59:59.999	\N	2026-04-06 11:43:31.877	2026-04-06 11:43:31.877
cmnwktohj0001n9bolnkb5mdd	2026-04-12 16:00:00	2026-04-19 15:59:59.999	\N	2026-04-13 02:31:38.551	2026-04-13 02:31:38.551
\.


--
-- Name: hardware_categories hardware_categories_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hardware_categories
    ADD CONSTRAINT hardware_categories_pkey PRIMARY KEY (id);


--
-- Name: hardware_documents hardware_documents_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hardware_documents
    ADD CONSTRAINT hardware_documents_pkey PRIMARY KEY (id);


--
-- Name: hardware_drivers hardware_drivers_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hardware_drivers
    ADD CONSTRAINT hardware_drivers_pkey PRIMARY KEY (id);


--
-- Name: hardware hardware_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hardware
    ADD CONSTRAINT hardware_pkey PRIMARY KEY (id);


--
-- Name: hardware_software hardware_software_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hardware_software
    ADD CONSTRAINT hardware_software_pkey PRIMARY KEY (id);


--
-- Name: personal_weekly_reports personal_weekly_reports_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.personal_weekly_reports
    ADD CONSTRAINT personal_weekly_reports_pkey PRIMARY KEY (id);


--
-- Name: project_hardware project_hardware_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.project_hardware
    ADD CONSTRAINT project_hardware_pkey PRIMARY KEY (id);


--
-- Name: project_phase_documents project_phase_documents_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.project_phase_documents
    ADD CONSTRAINT project_phase_documents_pkey PRIMARY KEY (id);


--
-- Name: project_software project_software_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.project_software
    ADD CONSTRAINT project_software_pkey PRIMARY KEY (id);


--
-- Name: projects projects_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.projects
    ADD CONSTRAINT projects_pkey PRIMARY KEY (id);


--
-- Name: software_categories software_categories_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.software_categories
    ADD CONSTRAINT software_categories_pkey PRIMARY KEY (id);


--
-- Name: software_documents software_documents_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.software_documents
    ADD CONSTRAINT software_documents_pkey PRIMARY KEY (id);


--
-- Name: software software_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.software
    ADD CONSTRAINT software_pkey PRIMARY KEY (id);


--
-- Name: software_versions software_versions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.software_versions
    ADD CONSTRAINT software_versions_pkey PRIMARY KEY (id);


--
-- Name: task_attachments task_attachments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.task_attachments
    ADD CONSTRAINT task_attachments_pkey PRIMARY KEY (id);


--
-- Name: task_dependencies task_dependencies_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.task_dependencies
    ADD CONSTRAINT task_dependencies_pkey PRIMARY KEY (id);


--
-- Name: task_stages task_stages_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.task_stages
    ADD CONSTRAINT task_stages_pkey PRIMARY KEY (id);


--
-- Name: tasks tasks_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tasks
    ADD CONSTRAINT tasks_pkey PRIMARY KEY (id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: weekly_report_items weekly_report_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.weekly_report_items
    ADD CONSTRAINT weekly_report_items_pkey PRIMARY KEY (id);


--
-- Name: weekly_reports weekly_reports_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.weekly_reports
    ADD CONSTRAINT weekly_reports_pkey PRIMARY KEY (id);


--
-- Name: hardware_brand_model_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX hardware_brand_model_key ON public.hardware USING btree (brand, model);


--
-- Name: hardware_categories_name_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX hardware_categories_name_key ON public.hardware_categories USING btree (name);


--
-- Name: hardware_software_hardware_id_software_version_id_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX hardware_software_hardware_id_software_version_id_key ON public.hardware_software USING btree (hardware_id, software_version_id);


--
-- Name: personal_weekly_reports_week_start_engineer_name_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX personal_weekly_reports_week_start_engineer_name_key ON public.personal_weekly_reports USING btree (week_start, engineer_name);


--
-- Name: project_hardware_project_id_hardware_id_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX project_hardware_project_id_hardware_id_key ON public.project_hardware USING btree (project_id, hardware_id);


--
-- Name: project_phase_documents_project_id_phase_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX project_phase_documents_project_id_phase_idx ON public.project_phase_documents USING btree (project_id, phase);


--
-- Name: project_software_project_id_software_id_software_version_id_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX project_software_project_id_software_id_software_version_id_key ON public.project_software USING btree (project_id, software_id, software_version_id);


--
-- Name: projects_project_number_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX projects_project_number_key ON public.projects USING btree (project_number);


--
-- Name: software_categories_name_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX software_categories_name_key ON public.software_categories USING btree (name);


--
-- Name: software_versions_software_id_version_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX software_versions_software_id_version_key ON public.software_versions USING btree (software_id, version);


--
-- Name: task_dependencies_predecessor_id_successor_id_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX task_dependencies_predecessor_id_successor_id_key ON public.task_dependencies USING btree (predecessor_id, successor_id);


--
-- Name: tasks_parent_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX tasks_parent_id_idx ON public.tasks USING btree (parent_id);


--
-- Name: tasks_project_id_stage_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX tasks_project_id_stage_id_idx ON public.tasks USING btree (project_id, stage_id);


--
-- Name: users_email_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX users_email_key ON public.users USING btree (email);


--
-- Name: weekly_report_items_project_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX weekly_report_items_project_id_idx ON public.weekly_report_items USING btree (project_id);


--
-- Name: weekly_report_items_report_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX weekly_report_items_report_id_idx ON public.weekly_report_items USING btree (report_id);


--
-- Name: weekly_reports_week_start_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX weekly_reports_week_start_key ON public.weekly_reports USING btree (week_start);


--
-- Name: hardware_documents hardware_documents_hardware_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hardware_documents
    ADD CONSTRAINT hardware_documents_hardware_id_fkey FOREIGN KEY (hardware_id) REFERENCES public.hardware(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: hardware_drivers hardware_drivers_hardware_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hardware_drivers
    ADD CONSTRAINT hardware_drivers_hardware_id_fkey FOREIGN KEY (hardware_id) REFERENCES public.hardware(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: hardware_software hardware_software_hardware_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hardware_software
    ADD CONSTRAINT hardware_software_hardware_id_fkey FOREIGN KEY (hardware_id) REFERENCES public.hardware(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: hardware_software hardware_software_software_version_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hardware_software
    ADD CONSTRAINT hardware_software_software_version_id_fkey FOREIGN KEY (software_version_id) REFERENCES public.software_versions(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: project_hardware project_hardware_hardware_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.project_hardware
    ADD CONSTRAINT project_hardware_hardware_id_fkey FOREIGN KEY (hardware_id) REFERENCES public.hardware(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: project_hardware project_hardware_project_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.project_hardware
    ADD CONSTRAINT project_hardware_project_id_fkey FOREIGN KEY (project_id) REFERENCES public.projects(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: project_phase_documents project_phase_documents_project_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.project_phase_documents
    ADD CONSTRAINT project_phase_documents_project_id_fkey FOREIGN KEY (project_id) REFERENCES public.projects(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: project_software project_software_project_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.project_software
    ADD CONSTRAINT project_software_project_id_fkey FOREIGN KEY (project_id) REFERENCES public.projects(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: project_software project_software_software_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.project_software
    ADD CONSTRAINT project_software_software_id_fkey FOREIGN KEY (software_id) REFERENCES public.software(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: project_software project_software_software_version_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.project_software
    ADD CONSTRAINT project_software_software_version_id_fkey FOREIGN KEY (software_version_id) REFERENCES public.software_versions(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: software_documents software_documents_software_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.software_documents
    ADD CONSTRAINT software_documents_software_id_fkey FOREIGN KEY (software_id) REFERENCES public.software(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: software_versions software_versions_software_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.software_versions
    ADD CONSTRAINT software_versions_software_id_fkey FOREIGN KEY (software_id) REFERENCES public.software(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: task_attachments task_attachments_document_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.task_attachments
    ADD CONSTRAINT task_attachments_document_id_fkey FOREIGN KEY (document_id) REFERENCES public.project_phase_documents(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: task_attachments task_attachments_task_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.task_attachments
    ADD CONSTRAINT task_attachments_task_id_fkey FOREIGN KEY (task_id) REFERENCES public.tasks(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: task_dependencies task_dependencies_predecessor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.task_dependencies
    ADD CONSTRAINT task_dependencies_predecessor_id_fkey FOREIGN KEY (predecessor_id) REFERENCES public.tasks(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: task_dependencies task_dependencies_successor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.task_dependencies
    ADD CONSTRAINT task_dependencies_successor_id_fkey FOREIGN KEY (successor_id) REFERENCES public.tasks(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: tasks tasks_parent_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tasks
    ADD CONSTRAINT tasks_parent_id_fkey FOREIGN KEY (parent_id) REFERENCES public.tasks(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: tasks tasks_project_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tasks
    ADD CONSTRAINT tasks_project_id_fkey FOREIGN KEY (project_id) REFERENCES public.projects(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: tasks tasks_stage_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tasks
    ADD CONSTRAINT tasks_stage_id_fkey FOREIGN KEY (stage_id) REFERENCES public.task_stages(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: weekly_report_items weekly_report_items_project_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.weekly_report_items
    ADD CONSTRAINT weekly_report_items_project_id_fkey FOREIGN KEY (project_id) REFERENCES public.projects(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: weekly_report_items weekly_report_items_report_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.weekly_report_items
    ADD CONSTRAINT weekly_report_items_report_id_fkey FOREIGN KEY (report_id) REFERENCES public.weekly_reports(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: SCHEMA public; Type: ACL; Schema: -; Owner: postgres
--

REVOKE USAGE ON SCHEMA public FROM PUBLIC;


--
-- PostgreSQL database dump complete
--

\unrestrict RevYjB9n40NEtLtZWNbGOfeU7IFbfjxilx6wvwoFtqZjxViLBBVSXeKIqziPliQ

