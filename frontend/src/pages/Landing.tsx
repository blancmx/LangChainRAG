/** 首页 — 蓝白主题 (Nous Research 风格) + 丰富内容 */
import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Prism from '../components/Prism/Prism';
import AuthModal from '../components/Auth/AuthModal';
import './LandingBase.css';
import './LandingNavbar.css';
import './LandingHero.css';
import './LandingContent.css';
import './LandingCTA.css';
import './LandingFooter.css';

const FEATURES = [
  {
    icon: '🧠',
    title: '智能语义检索',
    desc: '基于向量语义与关键词的混合搜索（Hybrid Search），精准理解每个问题的深层意图，返回最相关的内容片段。',
    highlight: 'Hybrid Search',
  },
  {
    icon: '📄',
    title: '多格式文档支持',
    desc: '支持 PDF、Word、TXT、Markdown 等多种格式，自动解析、语义分块、向量化嵌入，一键导入即用。',
    highlight: 'Auto Processing',
  },
  {
    icon: '⚡',
    title: '实时流式输出',
    desc: '基于 SSE 的流式问答引擎，首 token 毫秒级响应，逐词呈现推理过程，让对话自然流畅无等待。',
    highlight: 'Streaming SSE',
  },
  {
    icon: '🔐',
    title: '企业权限管控',
    desc: '多用户隔离与基于角色的访问控制（RBAC），管理员独立管理知识库，保障企业数据安全合规。',
    highlight: 'RBAC',
  },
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
] as const;

/** 滚动渐入 Hook */
function useFadeInOnScroll() {
  const observerRef = useRef<IntersectionObserver | null>(null);
  const observeRef = useCallback((node: HTMLElement | null) => {
    if (observerRef.current) observerRef.current.disconnect();
    if (!node) return;
    observerRef.current = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add('landing-visible')),
      { threshold: 0.08 },
    );
    observerRef.current.observe(node);
  }, []);
  return observeRef;
}

export default function Landing() {
  const navigate = useNavigate();
  const [authOpen, setAuthOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const fadeInRef = useFadeInOnScroll();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLoginSuccess = () => navigate('/chat');
  const scrollToFeatures = () =>
    document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });

  return (
    <div className="landing-page">
      {/* =============================== 导航栏 =============================== */}
      <nav className={`landing-navbar${scrolled ? ' landing-navbar-scrolled' : ''}`}>
        <a className="landing-navbar-logo" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <div className="landing-navbar-logo-icon">💡</div>
          <div>
            <div className="landing-navbar-title">知识库问答系统</div>
            <div className="landing-navbar-subtitle">RAG Knowledge Base</div>
          </div>
        </a>

        <div className="landing-navbar-links">
          <span className="landing-navbar-link" onClick={scrollToFeatures}>功能特性</span>
          <span className="landing-navbar-link" onClick={() => document.getElementById('usecases')?.scrollIntoView({ behavior: 'smooth' })}>
            使用场景
          </span>
          <a className="landing-navbar-link" href="https://github.com" target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
        </div>

        <button className="landing-navbar-login-btn" onClick={() => setAuthOpen(true)}>
          登录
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

        {/* 蓝色光晕叠加 */}
        <div className="landing-hero-overlay" />
        <div className="landing-hero-glow landing-hero-glow-1" />
        <div className="landing-hero-glow landing-hero-glow-2" />

        <div className="landing-hero-content">
          <div className="landing-hero-badge">
            <span className="landing-hero-badge-dot" />
            Powered by LangChain + RAG
          </div>
          <h1 className="landing-hero-title">
            <span className="landing-hero-title-gradient">让您的文档变得可对话</span>
          </h1>
          <p className="landing-hero-subtitle">
            基于 RAG 技术构建的企业级智能问答系统。上传文档即可用自然语言与知识库对话，
            答案附带精准引用来源，大幅提升信息检索效率。
          </p>
          <div className="landing-hero-actions">
            <button className="landing-hero-cta-primary" onClick={() => setAuthOpen(true)}>
              开始使用 →
            </button>
            <button className="landing-hero-cta-secondary" onClick={scrollToFeatures}>
              了解更多
            </button>
          </div>
        </div>

        <div className="landing-hero-scroll" onClick={scrollToFeatures}>
          <span>SCROLL</span>
          <div className="landing-hero-scroll-line" />
        </div>
      </section>

      {/* =============================== 特性区域 =============================== */}
      <section id="features" className="landing-section">
        <div className="landing-section-header">
          <div className="landing-section-label">Features</div>
          <h2 className="landing-section-title">企业级 RAG 核心能力</h2>
          <p className="landing-section-desc">
            从文档导入到智能问答，全链路优化，为企业提供开箱即用的知识管理体验。
          </p>
        </div>
        <div className="landing-features-grid">
          {FEATURES.map((f) => (
            <div key={f.title} className="landing-feature-card" ref={fadeInRef}>
              <div className="landing-feature-icon">{f.icon}</div>
              <h3 className="landing-feature-title">{f.title}</h3>
              <p className="landing-feature-desc">{f.desc}</p>
              <span className="landing-feature-highlight">{f.highlight}</span>
            </div>
          ))}
        </div>
      </section>

      {/* =============================== 工作原理 =============================== */}
      <section className="landing-section landing-section-alt">
        <div className="landing-section-header">
          <div className="landing-section-label">How It Works</div>
          <h2 className="landing-section-title">三步完成知识库搭建</h2>
          <p className="landing-section-desc">
            简单的三步流程，即可将您的文档转化为可交互的智能问答知识库。
          </p>
        </div>
        <div className="landing-steps">
          {STEPS.map((s) => (
            <div key={s.number} className="landing-step-card" ref={fadeInRef}>
              <div className="landing-step-number">{s.number}</div>
              <div className="landing-step-icon">{s.icon}</div>
              <h3 className="landing-step-title">{s.title}</h3>
              <p className="landing-step-desc">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* =============================== 使用场景 =============================== */}
      <section id="usecases" className="landing-section">
        <div className="landing-section-header">
          <div className="landing-section-label">Use Cases</div>
          <h2 className="landing-section-title">适配多种业务场景</h2>
          <p className="landing-section-desc">
            无论您是内部知识管理还是外部客户服务，都能找到适合的解决方案。
          </p>
        </div>
        <div className="landing-usecases-grid">
          {USE_CASES.map((uc) => (
            <div key={uc.title} className="landing-usecase-card" ref={fadeInRef}>
              <div className="landing-usecase-icon">{uc.icon}</div>
              <h3 className="landing-usecase-title">{uc.title}</h3>
              <p className="landing-usecase-desc">{uc.desc}</p>
              <div className="landing-usecase-tags">
                {uc.tags.map((t) => (
                  <span key={t} className="landing-usecase-tag">{t}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =============================== 技术栈 =============================== */}
      <section className="landing-section landing-section-alt">
        <div className="landing-section-header">
          <div className="landing-section-label">Technology</div>
          <h2 className="landing-section-title">技术栈</h2>
          <p className="landing-section-desc">
            采用业界领先的开源技术构建，稳定可靠，易于扩展。
          </p>
        </div>
        <div className="landing-tech-grid">
          {TECH_STACK.map((t) => (
            <div key={t} className="landing-tech-badge" ref={fadeInRef}>
              {t}
            </div>
          ))}
        </div>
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
                fontSize: 17,
              }}>💡</div>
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
