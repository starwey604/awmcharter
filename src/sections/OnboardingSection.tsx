import { BookOpen, Code2, Keyboard, Sparkles } from 'lucide-react'
import { ShowcaseMedia } from '../components/ShowcaseMedia'

export function OnboardingSection() {
  return (
    <section id="onboarding" className="section-block" aria-labelledby="onboarding-title">
      <div className="section-head centered">
        <span className="awmc-pill">零门槛起步</span>
        <h2 id="onboarding-title">第一次写谱，也不用四处找教程</h2>
        <p className="section-desc">
          写谱不该从翻找零散文档开始。AWMCharter 内置从基础谱面语法到各项工具的交互式指引，
          配合实时语法错误定位与示例曲目，打开软件就能边看边练；当你熟悉之后，同样可以随时切回纯文本编辑器与快捷键工作流，自由掌控每一处细节。
        </p>
      </div>

      <div className="onboarding-grid">
        <article className="onboarding-card awmc-card with-brackets">
          <div className="onboarding-card-head">
            <span className="chip-icon" aria-hidden="true"><BookOpen size={17} /></span>
            <div>
              <h3>内置交互指引 &amp; 示例曲目</h3>
              <p>开箱自带示范曲，边动手边熟悉盘面与工具</p>
            </div>
          </div>
          <ShowcaseMedia slot="onboarding" />
        </article>

        <article className="onboarding-card onboarding-code-card awmc-card">
          <div className="onboarding-card-head">
            <span className="chip-icon" aria-hidden="true"><Code2 size={17} /></span>
            <div>
              <h3>实时错误定位 &amp; 纯文本工作流</h3>
              <p>随时切换高效代码直写，键盘快捷键与语法校验实时护航</p>
            </div>
          </div>

          <div className="code-preview" aria-label="谱面语法与实时校验示意">
            <div className="code-preview-bar">
              <span>Irregular · MASTER</span>
              <span className="code-tag">Simai 实时校验</span>
            </div>
            <pre><code>
              <span className="code-line"><i className="ln">1</i><span className="tok-key">(160)</span><span className="tok-num">{'{8}'}</span> 1, 2, 3, 4,</span>
              <span className="code-line"><i className="ln">2</i>5/6, 7-3<span className="tok-str">[8:1]</span>, , 8h<span className="tok-str">[4:1]</span>,</span>
              <span className="code-line is-error"><i className="ln">3</i>1-5<span className="tok-err">[8:0]</span>, 2b, 4/5, ,</span>
              <span className="code-line"><i className="ln">4</i><span className="tok-num">{'{16}'}</span> 1,2,3,4,5,6,7,8,</span>
            </code></pre>
            <div className="code-diag">
              <span className="diag-dot" aria-hidden="true" />
              <span>第 3 行：滑条时值分子需大于 0，点击即可跳转到出错片段</span>
            </div>
          </div>

          <div className="workflow-pills">
            <span><Sparkles size={14} aria-hidden="true" />实时报错定位</span>
            <span><Keyboard size={14} aria-hidden="true" />全键盘快捷键</span>
            <span><Code2 size={14} aria-hidden="true" />纯文本无损直编</span>
          </div>
        </article>
      </div>
    </section>
  )
}
