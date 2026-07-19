/** 首页 — 蓝白主题 + 特效 + 丰富内容 */
import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  MessageOutlined, FileTextOutlined, TeamOutlined,
  ThunderboltOutlined, SafetyCertificateOutlined,
  BookOutlined, BulbOutlined,
} from '@ant-design/icons';
import Prism from '../components/Prism/Prism';
import AuthModal from '../components/Auth/AuthModal';
import BrandIcon from '../components/Common/BrandIcon';
import './LandingBase.css';
import './LandingNavbar.css';
import './LandingHero.css';
import './LandingContent.css';
import './LandingCTA.css';
import './LandingFooter.css';

// ═══════════════════════════════════════════
//  数据
// ═══════════════════════════════════════════

const FEATURES = [
  {
    icon: <BulbOutlined />,
    title: '智能语义检索',
    desc: '基于向量语义与关键词的混合搜索（Hybrid Search），精准理解每个问题的深层意图，返回最相关的内容片段。',
    detail: '采用先进的 Embedding 模型将文本映射到高维语义空间，结合 BM25 关键词匹配进行加权融合（默认 7:3），再通过 MMR 最大边际相关性算法确保检索结果的多样性，避免信息冗余。',
    highlight: 'Hybrid Search',
  },
  {
    icon: <FileTextOutlined />,
    title: '多格式文档支持',
    desc: '支持 PDF、Word、TXT、Markdown 等多种格式，自动解析、语义分块、向量化嵌入，一键导入即用。',
    detail: '底层集成 PyMuPDF（PDF）、python-docx（Word）、pandas（Excel）等多格式解析引擎，采用 RecursiveCharacterTextSplitter 递归分割策略，按 Markdown 标题保持章节完整性，chunk 重叠 10-20% 避免信息截断。',
    highlight: 'Auto Processing',
  },
  {
    icon: <ThunderboltOutlined />,
    title: '实时流式输出',
    desc: '基于 SSE 的流式问答引擎，首 token 毫秒级响应，逐词呈现推理过程，让对话自然流畅无等待。',
    detail: '采用 FastAPI StreamingResponse 结合 Server-Sent Events 协议，检索与生成阶段分离推送 — 先返回检索到的知识来源，再逐 token 流式输出 LLM 回答，浏览器端实时渲染，首屏延迟 < 1s。',
    highlight: 'Streaming SSE',
  },
  {
    icon: <SafetyCertificateOutlined />,
    title: '企业权限管控',
    desc: '多用户隔离与基于角色的访问控制（RBAC），管理员独立管理知识库，保障企业数据安全合规。',
    detail: '基于 JWT 无状态认证 + OAuth2 Password Flow，用户与会话严格隔离。管理员拥有知识库管理后台，支持文档上传 / 删除 / 重索引；普通用户仅可问答，数据互不可见。',
    highlight: 'RBAC',
  },
] as const;

const STATS = [
  { icon: <FileTextOutlined />, value: 10000, suffix: '+', label: '文档处理', desc: 'PDF / Word / TXT' },
  { icon: <TeamOutlined />, value: 5000, suffix: '+', label: '活跃用户', desc: '企业客户遍布全球' },
  { icon: <MessageOutlined />, value: 100000, suffix: '+', label: '问答次数', desc: '累计回答用户查询' },
  { icon: <SafetyCertificateOutlined />, value: 99.2, suffix: '%', label: '准确率', desc: '基于用户反馈统计' },
] as const;

const STEPS = [
  { number: '01', icon: '📤', title: '上传文档', desc: '上传 PDF、Word 等企业文档至知识库，支持批量处理和自动格式识别，无需手动整理。' },
  { number: '02', icon: '🔧', title: '智能处理', desc: '系统自动解析文档内容，语义分块、向量化嵌入，构建高精度可检索的知识索引。' },
  { number: '03', icon: '💬', title: '开始问答', desc: '用自然语言与您的知识库对话，系统精准检索并生成带引用来源的结构化答案。' },
] as const;

const USE_CASES = [
  {
    icon: '🏢',
    title: '企业内部知识库',
    desc: '将企业规章制度、产品文档、技术手册等集中管理，员工可通过自然语言快速查询，提升工作效率。',
    tags: ['规章制度', '产品文档', '员工培训'],
  },
  {
    icon: '🛒',
    title: '电商商品问答',
    desc: '为电商平台构建智能客服，基于商品信息库实时回答用户关于价格、规格、库存等问题，降低人工成本。',
    tags: ['智能客服', '商品咨询', '售前支持'],
  },
  {
    icon: '📚',
    title: '学术研究与分析',
    desc: '研究人员上传论文、报告等文献资料，通过问答形式快速提取关键信息和研究发现，加速知识萃取。',
    tags: ['文献分析', '研究辅助', '知识萃取'],
  },
] as const;

const TECH_STACK = [
  'LangChain', 'FastAPI', 'React',
  'Milvus', 'OpenAI', 'Ant Design',
  'Python', 'TypeScript',
] as const;

const FAQS = [
  {
    q: '支持哪些文档格式上传？',
    a: '目前支持 PDF、Word（.docx）、Excel（.xlsx）、TXT 和 Markdown 格式。系统会自动解析文档内容并进行语义分块处理，无需手动预处理。',
  },
  {
    q: '如何保证数据安全与隐私？',
    a: '系统采用多用户隔离机制，每个用户只能访问自己的会话和知识库。JWT 认证确保 API 安全，管理员可独立管理企业知识库，数据存储于本地，无需担心外泄。',
  },
  {
    q: '支持哪些大语言模型（LLM）？',
    a: '支持 OpenAI 兼容 API（GPT-4o、GPT-4o-mini 等）和 Ollama 本地部署（Qwen2、Llama3 等）。通过 .env 配置即可切换，无需修改代码。',
  },
  {
    q: '是否需要 GPU 或高性能服务器？',
    a: '不需要。嵌入模型调用云端 API（如 OpenAI text-embedding-ada-002），LLM 也可通过云端 API 调用。向量数据库使用 Milvus Lite（内嵌模式），仅占用少量内存。',
  },
  {
    q: '知识库支持多人协作吗？',
    a: '当前版本支持多用户登录，但每个用户的知识库相互隔离。管理员角色可统一管理所有文档。后续版本将加入团队协作和知识库共享功能。',
  },
  {
    q: '如何部署到生产环境？',
    a: '后端使用 Uvicorn 部署，前端通过 Vite 构建静态文件后使用 Nginx 托管。提供完整的 Docker 部署方案，支持一键启动。',
  },
] as const;

const TESTIMONIALS = [
  {
    quote: '将公司 2000+ 份产品文档接入系统后，客服响应时间从平均 15 分钟缩短到 30 秒，效率提升显著。',
    name: '张明',
    role: '某电商平台技术总监',
  },
  {
    quote: '部署简单，配置灵活。最惊喜的是流式输出体验，客户咨询时几乎感觉不到等待，推荐指数五星。',
    name: '李华',
    role: '某 SaaS 企业 CTO',
  },
  {
    quote: '开源方案能做到这个水平非常难得。混合检索的准确率远超预期，特别是处理长尾问题的能力很强。',
    name: '王磊',
    role: '某 AI 创业公司算法负责人',
  },
] as const;

// ═══════════════════════════════════════════
//  Hooks
// ═══════════════════════════════════════════

/** 打字机效果 Hook */
function useTypewriter(text: string, speed = 50): string {
  const [displayed, setDisplayed] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    setDisplayed('');
    setDone(false);
    let idx = 0;
    const timer = setInterval(() => {
      idx++;
      setDisplayed(text.slice(0, idx));
      if (idx >= text.length) {
        clearInterval(timer);
        setDone(true);
      }
    }, speed);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, speed]);

  return done ? text : displayed;
}

/** 数字滚动动画 Hook */
function useCountUp(target: number, duration = 2000, startOnView = true): number {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    if (!startOnView) return;
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const stepTime = Math.max(16, duration / target);
          let current = 0;
          const increment = Math.max(1, Math.floor(target / (duration / 16)));
          const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
              setCount(target);
              clearInterval(timer);
            } else {
              setCount(current);
            }
          }, stepTime);
        }
      },
      { threshold: 0.3 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [target, duration, startOnView]);

  return startOnView ? count : target;
}

/** 鼠标视差 Hook */
function useMouseParallax(factor = 0.04) {
  const ref = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onMove = (e: MouseEvent) => {
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      pos.current = {
        x: (e.clientX - cx) * factor,
        y: (e.clientY - cy) * factor,
      };
      el.style.transform = `translate(${pos.current.x}px, ${pos.current.y}px)`;
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [factor]);

  return ref;
}

/** 浮动粒子生成 */
function useParticles(count = 20) {
  return useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      size: 2 + Math.random() * 5,
      x: Math.random() * 100,
      y: Math.random() * 100,
      duration: 6 + Math.random() * 10,
      delay: Math.random() * 8,
      opacity: 0.08 + Math.random() * 0.15,
      drift: -30 + Math.random() * 60,
      distance: -(150 + Math.random() * 250),
      color: Math.random() > 0.5
        ? 'rgba(48, 80, 255, 0.3)'
        : 'rgba(99, 102, 241, 0.25)',
    }));
  }, [count]);
}

// ═══════════════════════════════════════════
//  主组件
// ═══════════════════════════════════════════

export default function Landing() {
  const navigate = useNavigate();
  const [authOpen, setAuthOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const parallaxRef = useMouseParallax(0.03);
  const particles = useParticles(25);

  // Hero typewriter
  const typewriterText = useTypewriter(
    '上传文档即可用自然语言与知识库对话，答案附带精准引用来源，大幅提升信息检索效率。',
    30,
  );

  // Scroll events
  useEffect(() => {
    const onScroll = () => {
      const sy = window.scrollY;
      setScrolled(sy > 20);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(Math.min(sy / max, 1));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLoginSuccess = () => navigate('/chat');
  const scrollToFeatures = () =>
    document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });

  // ─── Motion variants ───
  const fadeUp: any = {
    hidden: { opacity: 0, y: 30 },
    visible: (i = 0) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.1, duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
    }),
  };

  const staggerContainer: any = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.1 },
    },
  };

  const fadeInRight: any = {
    hidden: { opacity: 0, x: 60 },
    visible: (i = 0) => ({
      opacity: 1,
      x: 0,
      transition: { delay: i * 0.1, duration: 0.55, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
    }),
  };

  return (
    <div className="landing-page">
      {/* ── 滚动进度条 ── */}
      <div className="landing-scroll-progress" style={{ width: `${scrollProgress * 100}%` }} />

      {/* =============================== 导航栏 =============================== */}
      <nav className={`landing-navbar${scrolled ? ' landing-navbar-scrolled' : ''}`}>
        <a className="landing-navbar-logo" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <div className="landing-navbar-logo-icon">
            <BrandIcon size={20} dark />
          </div>
          <div>
            <div className="landing-navbar-title">知识库问答系统</div>
            <div className="landing-navbar-subtitle">RAG Knowledge Base</div>
          </div>
        </a>

        <div className="landing-navbar-links">
          <span className="landing-navbar-link" onClick={scrollToFeatures}>功能特性</span>
          <span className="landing-navbar-link" onClick={() => document.getElementById('stats')?.scrollIntoView({ behavior: 'smooth' })}>
            数据统计
          </span>
          <span className="landing-navbar-link" onClick={() => document.getElementById('usecases')?.scrollIntoView({ behavior: 'smooth' })}>
            使用场景
          </span>
          <span className="landing-navbar-link" onClick={() => document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' })}>
            常见问题
          </span>
          <a className="landing-navbar-link" href="https://github.com" target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
        </div>

        <button className="landing-navbar-login-btn" onClick={() => setAuthOpen(true)}>
          登录 / 注册
        </button>
      </nav>

      {/* =============================== Hero =============================== */}
      <section className="landing-hero">
        <div className="landing-hero-prism">
          <Prism
            animationType="3drotate"
            timeScale={0.2}
            height={3.0}
            baseWidth={5.0}
            scale={4.0}
            hueShift={0.6}
            colorFrequency={1.3}
            noise={0.12}
            glow={1.2}
            bloom={1.0}
            transparent={true}
          />
        </div>

        {/* 浮动粒子 */}
        <div className="landing-hero-particles">
          {particles.map((p) => (
            <div
              key={p.id}
              className="landing-particle"
              style={{
                '--particle-size': `${p.size}px`,
                '--particle-x': `${p.x}%`,
                '--particle-y': `${p.y}%`,
                '--particle-duration': `${p.duration}s`,
                '--particle-delay': `${p.delay}s`,
                '--particle-opacity': p.opacity,
                '--particle-drift': `${p.drift}px`,
                '--particle-distance': `${p.distance}px`,
                '--particle-color': p.color,
              } as React.CSSProperties}
            />
          ))}
        </div>

        {/* 蓝色光晕叠加 */}
        <div className="landing-hero-overlay" />
        <div className="landing-hero-glow landing-hero-glow-1" />
        <div className="landing-hero-glow landing-hero-glow-2" />

        <div className="landing-hero-content" ref={parallaxRef}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <div className="landing-hero-badge">
              <span className="landing-hero-badge-dot" />
              Powered by LangChain + RAG
            </div>
          </motion.div>

          <motion.h1
            className="landing-hero-title"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
          >
            <span className="landing-hero-title-gradient">让您的文档变得可对话</span>
          </motion.h1>

          <motion.p
            className="landing-hero-subtitle"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <span className="landing-typewriter">
              {typewriterText}
              <span className="landing-typewriter-cursor" />
            </span>
          </motion.p>

          <motion.div
            className="landing-hero-actions"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.55 }}
          >
            <button className="landing-hero-cta-primary" onClick={() => setAuthOpen(true)}>
              开始使用 →
            </button>
            <button className="landing-hero-cta-secondary" onClick={scrollToFeatures}>
              了解更多
            </button>
          </motion.div>
        </div>

        <div className="landing-hero-scroll" onClick={scrollToFeatures}>
          <span>SCROLL</span>
          <div className="landing-hero-scroll-line" />
        </div>
      </section>

      {/* =============================== 统计数据 =============================== */}
      <section id="stats" className="landing-section">
        <motion.div
          className="landing-section-header"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          variants={fadeUp}
        >
          <div className="landing-section-label">Statistics</div>
          <h2 className="landing-section-title">平台数据一览</h2>
          <p className="landing-section-desc">
            持续增长的用户和文档处理量，见证了企业知识管理的数字化变革。
          </p>
        </motion.div>
        <div className="landing-stats-grid" ref={useRef<HTMLDivElement>(null)}>
          {STATS.map((stat, i) => (
            <StatCard key={stat.label} stat={stat} index={i} />
          ))}
        </div>
      </section>

      {/* =============================== 特性区域 =============================== */}
      <section id="features" className="landing-section landing-section-alt">
        <motion.div
          className="landing-section-header"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          variants={fadeUp}
        >
          <div className="landing-section-label">Features</div>
          <h2 className="landing-section-title">企业级 RAG 核心能力</h2>
          <p className="landing-section-desc">
            从文档导入到智能问答，全链路优化，为企业提供开箱即用的知识管理体验。
          </p>
        </motion.div>
        <motion.div
          className="landing-features-grid"
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
        >
          {FEATURES.map((f, i) => (
            <motion.div key={f.title} className="landing-feature-card card-gradient-border" variants={fadeInRight} custom={i}>
              <div className="landing-feature-inner">
                <div className="landing-feature-front">
                  <div className="landing-feature-icon">{f.icon}</div>
                  <h3 className="landing-feature-title">{f.title}</h3>
                  <p className="landing-feature-desc">{f.desc}</p>
                  <span className="landing-feature-highlight">{f.highlight}</span>
                </div>
                <div className="landing-feature-detail-panel">
                  <h4 className="landing-feature-detail-title">⚙️ 实现原理</h4>
                  <p className="landing-feature-detail-text">{f.detail}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* =============================== 工作原理 =============================== */}
      <section className="landing-section">
        <motion.div
          className="landing-section-header"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          variants={fadeUp}
        >
          <div className="landing-section-label">How It Works</div>
          <h2 className="landing-section-title">三步完成知识库搭建</h2>
          <p className="landing-section-desc">
            简单的三步流程，即可将您的文档转化为可交互的智能问答知识库。
          </p>
        </motion.div>
        <motion.div
          className="landing-steps"
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
        >
          {STEPS.map((s) => (
            <motion.div key={s.number} className="landing-step-card" variants={fadeUp}>
              <div className="landing-step-number">{s.number}</div>
              <div className="landing-step-icon">{s.icon}</div>
              <h3 className="landing-step-title">{s.title}</h3>
              <p className="landing-step-desc">{s.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* =============================== 使用场景 =============================== */}
      <section id="usecases" className="landing-section landing-section-alt">
        <motion.div
          className="landing-section-header"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          variants={fadeUp}
        >
          <div className="landing-section-label">Use Cases</div>
          <h2 className="landing-section-title">适配多种业务场景</h2>
          <p className="landing-section-desc">
            无论您是内部知识管理还是外部客户服务，都能找到适合的解决方案。
          </p>
        </motion.div>
        <motion.div
          className="landing-usecases-grid"
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
        >
          {USE_CASES.map((uc) => (
            <motion.div key={uc.title} className="landing-usecase-card" variants={fadeUp}>
              <div className="landing-usecase-icon">{uc.icon}</div>
              <h3 className="landing-usecase-title">{uc.title}</h3>
              <p className="landing-usecase-desc">{uc.desc}</p>
              <div className="landing-usecase-tags">
                {uc.tags.map((t) => (
                  <span key={t} className="landing-usecase-tag">{t}</span>
                ))}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* =============================== 客户评价 =============================== */}
      <section className="landing-section">
        <motion.div
          className="landing-section-header"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          variants={fadeUp}
        >
          <div className="landing-section-label">Testimonials</div>
          <h2 className="landing-section-title">客户评价</h2>
          <p className="landing-section-desc">
            来自不同行业用户的真实反馈，见证我们的产品价值。
          </p>
        </motion.div>
        <motion.div
          className="landing-testimonials-grid"
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
        >
          {TESTIMONIALS.map((t) => (
            <motion.div key={t.name} className="landing-testimonial-card" variants={fadeUp}>
              <p className="landing-testimonial-quote">{t.quote}</p>
              <div className="landing-testimonial-author">
                <div className="landing-testimonial-avatar">{t.name[0]}</div>
                <div>
                  <div className="landing-testimonial-name">{t.name}</div>
                  <div className="landing-testimonial-role">{t.role}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* =============================== 技术栈 =============================== */}
      <section className="landing-section landing-section-alt">
        <motion.div
          className="landing-section-header"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          variants={fadeUp}
        >
          <div className="landing-section-label">Technology</div>
          <h2 className="landing-section-title">技术栈</h2>
          <p className="landing-section-desc">
            采用业界领先的开源技术构建，稳定可靠，易于扩展。
          </p>
        </motion.div>
        <motion.div
          className="landing-tech-grid"
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
        >
          {TECH_STACK.map((t) => (
            <motion.div key={t} className="landing-tech-badge" variants={fadeUp}>
              {t}
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* =============================== FAQ =============================== */}
      <section id="faq" className="landing-section">
        <motion.div
          className="landing-section-header"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          variants={fadeUp}
        >
          <div className="landing-section-label">FAQ</div>
          <h2 className="landing-section-title">常见问题</h2>
          <p className="landing-section-desc">
            关于知识库问答系统的常见疑问，这里为您一一解答。
          </p>
        </motion.div>
        <motion.div
          className="landing-faq-list"
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
        >
          {FAQS.map((faq, i) => (
            <motion.div
              key={i}
              className={`landing-faq-item${activeFaq === i ? ' active' : ''}`}
              variants={fadeUp}
              onClick={() => setActiveFaq(activeFaq === i ? null : i)}
            >
              <div className="landing-faq-question">
                <span>{faq.q}</span>
                <span className="faq-icon">+</span>
              </div>
              <div className="landing-faq-answer">{faq.a}</div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* =============================== CTA =============================== */}
      <section className="landing-cta">
        <div className="landing-cta-content">
          <h2 className="landing-cta-title">准备好开始了吗？</h2>
          <p className="landing-cta-desc">
            立即体验企业级 RAG 问答系统，让文档管理变得前所未有的高效智能。
          </p>
          <button className="landing-cta-btn" onClick={() => setAuthOpen(true)}>
            免费开始使用 →
          </button>
        </div>
      </section>

      {/* =============================== Footer =============================== */}
      <footer className="landing-footer">
        <div className="landing-footer-inner">
          <div className="landing-footer-brand">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{
                width: 32, height: 32, borderRadius: 8,
                background: 'linear-gradient(135deg, #3050FF, #4B6BFF)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <BrandIcon size={20} dark />
              </div>
              <span style={{ fontWeight: 700, fontSize: 16, color: 'var(--lp-text)' }}>
                知识库问答系统
              </span>
            </div>
            <p>
              基于 LangChain + RAG 技术构建的企业级智能知识管理平台。
              让文档可对话，让知识更高效。
            </p>
          </div>
          <div>
            <div className="landing-footer-col-title">产品</div>
            <ul className="landing-footer-links">
              <li><a onClick={scrollToFeatures}>功能特性</a></li>
              <li><a onClick={() => document.getElementById('usecases')?.scrollIntoView({ behavior: 'smooth' })}>使用场景</a></li>
              <li><a onClick={() => document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' })}>常见问题</a></li>
              <li><a href="https://github.com" target="_blank" rel="noopener noreferrer">开源社区</a></li>
            </ul>
          </div>
          <div>
            <div className="landing-footer-col-title">支持</div>
            <ul className="landing-footer-links">
              <li><a onClick={() => setAuthOpen(true)}>登录系统</a></li>
              <li><a href="https://github.com" target="_blank" rel="noopener noreferrer">提交 Issue</a></li>
              <li><a href="mailto:support@example.com">联系我们</a></li>
            </ul>
          </div>
        </div>
        <div className="landing-footer-bottom">
          <span>Built with LangChain · RAG Knowledge Base System</span>
          <span>MIT License · 2026</span>
        </div>
      </footer>

      {/* =============================== 登录弹窗 =============================== */}
      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onSuccess={handleLoginSuccess}
      />
    </div>
  );
}

// ═══════════════════════════════════════════
//  StatCard — 带动画计数的统计卡片
// ═══════════════════════════════════════════
function StatCard({ stat, index }: {
  stat: { icon: React.ReactNode; value: number; suffix: string; label: string; desc: string };
  index: number;
}) {
  const count = useCountUp(stat.value, 2200);
  const displayValue = stat.suffix === '%' ? count.toFixed(1) : Math.round(count).toLocaleString();

  return (
    <motion.div
      className="landing-stat-card"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
    >
      <span className="landing-stat-icon">{stat.icon}</span>
      <div className="landing-stat-number">
        {displayValue}
        <span className="suffix">{stat.suffix}</span>
      </div>
      <div className="landing-stat-label">{stat.label}</div>
      <div style={{ fontSize: 13, color: 'var(--lp-text-tertiary)', marginTop: 4 }}>{stat.desc}</div>
    </motion.div>
  );
}
