import sys

with open('index.html', 'r', encoding='utf-8') as f:
    content = f.read()

graph_section = """
    <!-- ======================================================
         GRAPH VISUALIZER SECTION
         ====================================================== -->
    <section id="graph-visualizer" class="page-section visualizer-section hidden" aria-label="Graph Visualizer">

      <!-- Breadcrumb / back -->
      <div class="section-header">
        <button class="back-btn" onclick="goHome()" aria-label="Go back to home">
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M12 5l-5 5 5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
          Back
        </button>
        <div class="breadcrumb" aria-label="breadcrumb">
          <span>Home</span><span aria-hidden="true"> / </span>
          <span class="breadcrumb-active">Graph Visualizer</span>
        </div>
      </div>

      <!-- LEARN ABOUT GRAPHS -->
      <div class="learn-section" id="graph-learn-section">
        <div class="learn-header">
          <div class="learn-badge" style="border-color:rgba(16,185,129,.4);background:rgba(16,185,129,.1);color:#34d399">📚 Educational Content</div>
          <h2 class="learn-title">Learn About <span style="background:linear-gradient(135deg,#059669,#10b981,#34d399);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text">Graphs</span></h2>
          <p class="learn-subtitle">Understand Graphs before you visualize — then challenge yourself with the quiz!</p>
        </div>
        <div class="learn-grid learn-grid-2">
          <div class="learn-card" style="border-color:rgba(16,185,129,.25)">
            <div class="learn-card-icon">🕸️</div>
            <h3 class="learn-card-title">What is a Graph?</h3>
            <p class="learn-card-body">A <strong>Graph</strong> is a non-linear data structure consisting of <strong>vertices</strong> (nodes) connected by <strong>edges</strong>. Unlike trees, graphs can have cycles and multiple connections.</p>
            <p class="learn-card-body">Graphs model social networks, road maps, computer networks, and dependency trees.</p>
            <ul class="learn-pill-list">
              <li style="background:rgba(16,185,129,.15);color:#34d399;border-color:rgba(16,185,129,.3)">Vertices &amp; Edges</li>
              <li style="background:rgba(16,185,129,.15);color:#34d399;border-color:rgba(16,185,129,.3)">Cycles Allowed</li>
              <li style="background:rgba(16,185,129,.15);color:#34d399;border-color:rgba(16,185,129,.3)">Non-Linear</li>
            </ul>
          </div>
          <div class="learn-card" style="border-color:rgba(16,185,129,.25);background:linear-gradient(135deg,var(--clr-surface),rgba(16,185,129,.06))">
            <div class="learn-card-icon">⚖️</div>
            <h3 class="learn-card-title">Graph Types</h3>
            <p class="learn-card-body"><strong>Undirected:</strong> A-B also means B-A. <strong>Directed (Digraph):</strong> edges go one way only.</p>
            <p class="learn-card-body"><strong>Weighted:</strong> edges have a cost (distance). <strong>Unweighted:</strong> all edges are equal. Dijkstra needs weights; BFS works best on unweighted.</p>
            <ul class="learn-pill-list">
              <li style="background:rgba(16,185,129,.15);color:#34d399;border-color:rgba(16,185,129,.3)">Directed / Undirected</li>
              <li style="background:rgba(16,185,129,.15);color:#34d399;border-color:rgba(16,185,129,.3)">Weighted / Unweighted</li>
            </ul>
          </div>
        </div>
        <div class="learn-grid learn-grid-2" style="margin-top:20px">
          <div class="learn-card" style="border-color:rgba(16,185,129,.25)">
            <div class="learn-card-icon">📖</div>
            <h3 class="learn-card-title">Key Terminology</h3>
            <ul class="info-list" style="margin-top:4px">
              <li><strong>Vertex / Node</strong> — a single point in the graph</li>
              <li><strong>Edge</strong> — connection between two vertices</li>
              <li><strong>Degree</strong> — number of edges a vertex has</li>
              <li><strong>Path</strong> — sequence of vertices connected by edges</li>
              <li><strong>Cycle</strong> — a path that returns to the start vertex</li>
              <li><strong>Adjacent</strong> — two vertices directly connected by an edge</li>
            </ul>
          </div>
          <div class="learn-card" style="border-color:rgba(16,185,129,.25)">
            <div class="learn-card-icon">🌍</div>
            <h3 class="learn-card-title">Real-World Applications</h3>
            <ul class="info-list" style="margin-top:4px">
              <li><strong>Navigation (GPS)</strong> — cities as nodes, roads as weighted edges</li>
              <li><strong>Social Networks</strong> — users as nodes, friendships as edges</li>
              <li><strong>Internet Routing</strong> — routers find fastest data path</li>
              <li><strong>Dependency Resolution</strong> — DFS detects circular dependencies</li>
              <li><strong>Recommendation Systems</strong> — graph of users and items</li>
            </ul>
          </div>
        </div>
        <div class="learn-subsection-title" style="color:#34d399;border-color:rgba(16,185,129,.2)">⚙️ Graph Algorithms</div>
        <div class="learn-grid learn-grid-3">
          <div class="learn-op-card" style="border-top-color:#06b6d4">
            <div class="op-icon">🌊</div><h4 class="op-name">BFS — Breadth First Search</h4>
            <p class="op-desc">Explores all neighbours before going deeper. Uses a <strong>Queue</strong>. Guarantees shortest hop-count path on unweighted graphs.</p>
            <code class="op-code">O(V + E) time · O(V) space</code>
          </div>
          <div class="learn-op-card" style="border-top-color:#8b5cf6">
            <div class="op-icon">🌀</div><h4 class="op-name">DFS — Depth First Search</h4>
            <p class="op-desc">Dives as deep as possible before backtracking. Uses a <strong>Stack</strong>. Excellent for cycle detection and topological sorting.</p>
            <code class="op-code">O(V + E) time · O(V) space</code>
          </div>
          <div class="learn-op-card" style="border-top-color:#f59e0b">
            <div class="op-icon">🏆</div><h4 class="op-name">Dijkstra's Algorithm</h4>
            <p class="op-desc">Greedily picks the closest unvisited vertex. Uses a <strong>Priority Queue</strong>. Finds the true shortest path in weighted non-negative graphs.</p>
            <code class="op-code">O((V+E) log V) · O(V) space</code>
          </div>
        </div>
        <div class="learn-subsection-title" style="color:#34d399;border-color:rgba(16,185,129,.2)">⏱️ Time Complexity</div>
        <div class="complexity-table-wrap">
          <table class="complexity-table">
            <thead><tr><th>Algorithm</th><th>Time</th><th>Space</th><th>Best For</th></tr></thead>
            <tbody>
              <tr><td><span class="op-badge" style="background:rgba(6,182,212,.15);color:#22d3ee">BFS</span></td><td><span class="complexity-badge good">O(V+E)</span></td><td>O(V)</td><td>Shortest path (unweighted), level traversal</td></tr>
              <tr><td><span class="op-badge" style="background:rgba(139,92,246,.15);color:#a78bfa">DFS</span></td><td><span class="complexity-badge good">O(V+E)</span></td><td>O(V)</td><td>Cycle detection, topological sort</td></tr>
              <tr><td><span class="op-badge" style="background:rgba(245,158,11,.15);color:#fbbf24">Dijkstra</span></td><td><span class="complexity-badge bad">O((V+E)logV)</span></td><td>O(V)</td><td>Shortest path in weighted graphs</td></tr>
            </tbody>
          </table>
        </div>
        <div class="quiz-cta" style="background:linear-gradient(135deg,rgba(16,185,129,.12),rgba(52,211,153,.08));border-color:rgba(16,185,129,.3)">
          <div class="quiz-cta-text">
            <h3>Ready to test your Graph knowledge?</h3>
            <p>You have read the theory — challenge yourself with 5 questions on BFS, DFS, and Dijkstra!</p>
          </div>
          <button class="quiz-open-btn" onclick="openGraphQuiz()" style="background:linear-gradient(135deg,#059669,#10b981);box-shadow:0 4px 20px rgba(16,185,129,.4)">🧠 Take the Quiz</button>
        </div>
      </div>

      <div class="section-divider" aria-hidden="true"><span>▼ Interactive Visualizer</span></div>

      <!-- GRAPH VISUALIZER LAYOUT -->
      <div class="graph-visualizer-layout">

        <!-- Left: Controls -->
        <aside class="control-panel" aria-label="Graph controls">
          <h2 class="panel-title">Graph Controls</h2>
          <div class="input-group">
            <label for="graph-algo-select" class="input-label">Algorithm</label>
            <select id="graph-algo-select" class="graph-select" onchange="onAlgoChange()">
              <option value="bfs">🌊 BFS — Breadth First Search</option>
              <option value="dfs">🌀 DFS — Depth First Search</option>
              <option value="dijkstra">🏆 Dijkstra's Shortest Path</option>
            </select>
          </div>
          <div class="input-group">
            <label for="graph-start-select" class="input-label">Start Node</label>
            <select id="graph-start-select" class="graph-select">
              <option value="A">Node A</option><option value="B">Node B</option><option value="C">Node C</option>
              <option value="D">Node D</option><option value="E">Node E</option><option value="F">Node F</option>
              <option value="G">Node G</option><option value="H">Node H</option><option value="I">Node I</option>
              <option value="J">Node J</option>
            </select>
          </div>
          <div class="btn-group">
            <button class="action-btn" id="btn-graph-start" onclick="startGraphAnimation()" style="background:linear-gradient(135deg,#059669,#10b981);box-shadow:0 4px 14px rgba(16,185,129,.3)">
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M6 4l10 6-10 6V4z" fill="currentColor"/></svg>
              Start
            </button>
            <button class="action-btn" id="btn-graph-pause" onclick="pauseResumeGraphAnimation()" disabled style="background:linear-gradient(135deg,#b45309,#f59e0b);box-shadow:0 4px 14px rgba(245,158,11,.3)">
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="5" y="4" width="4" height="12" rx="1" fill="currentColor"/><rect x="11" y="4" width="4" height="12" rx="1" fill="currentColor"/></svg>
              <span id="pause-btn-label">Pause</span>
            </button>
            <button class="action-btn" id="btn-graph-reset" onclick="resetGraphAnimation()" style="background:linear-gradient(135deg,#b91c1c,#ef4444);box-shadow:0 4px 14px rgba(239,68,68,.3)">
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 9A8 8 0 0116 16M4 9V4h5M16 11a8 8 0 01-12 5M16 11v5h-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
              Reset
            </button>
          </div>
          <div class="graph-step-row">
            <button class="graph-step-btn" id="btn-graph-prev" onclick="graphPrevStep()" disabled>
              <svg viewBox="0 0 16 16" fill="none" style="width:13px;height:13px"><path d="M10 3L5 8l5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
              Prev
            </button>
            <div class="graph-step-counter" id="graph-step-counter">0 / 0</div>
            <button class="graph-step-btn" id="btn-graph-next" onclick="graphNextStep()" disabled>
              Next
              <svg viewBox="0 0 16 16" fill="none" style="width:13px;height:13px"><path d="M6 3l5 5-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
          </div>
          <div class="speed-group">
            <div class="speed-header">
              <span class="input-label">Speed</span>
              <span class="speed-value" id="speed-value-label">Medium</span>
            </div>
            <input type="range" id="graph-speed-slider" class="speed-slider" min="1" max="5" value="3" oninput="onSpeedChange(this.value)">
            <div class="speed-ticks"><span>Slow</span><span>Fast</span></div>
          </div>
          <div class="stats-panel">
            <div class="stat-card" id="g-stat-steps"><span class="stat-label">Step</span><span class="stat-value" id="g-steps-display">—</span></div>
            <div class="stat-card" id="g-stat-visited"><span class="stat-label">Visited</span><span class="stat-value" id="g-visited-display">0</span></div>
          </div>
          <div class="graph-ds-display" id="graph-ds-display">
            <div class="graph-ds-label" id="graph-ds-label">Queue</div>
            <div class="graph-ds-content" id="graph-ds-content"><span class="graph-ds-empty">—</span></div>
          </div>
          <div class="message-box" id="graph-message-box" role="status" aria-live="polite"></div>
          <div class="info-box">
            <h3 class="info-title" id="graph-algo-info-title">🌊 BFS — How it Works</h3>
            <ul class="info-list" id="graph-algo-info-list">
              <li>Start at source, add to queue</li>
              <li>Visit each neighbour level by level</li>
              <li>Mark visited to avoid revisiting</li>
              <li>Guarantees shortest hop-count path</li>
            </ul>
          </div>
        </aside>

        <!-- Right: Canvas + Explanation -->
        <div class="graph-right-panel">
          <div class="graph-canvas-header">
            <span class="stack-label">Visual Graph</span>
            <span class="capacity-label">10 nodes · 15 edges · Weighted &amp; Undirected</span>
          </div>
          <div class="graph-legend">
            <div class="legend-item"><span class="legend-dot" style="background:#1e293b;border:2px solid #3b82f6"></span>Unvisited</div>
            <div class="legend-item"><span class="legend-dot" style="background:#f59e0b"></span>In Queue/Stack</div>
            <div class="legend-item"><span class="legend-dot" style="background:#06b6d4"></span>Current</div>
            <div class="legend-item"><span class="legend-dot" style="background:#10b981"></span>Visited</div>
            <div class="legend-item"><span class="legend-dot" style="background:#8b5cf6"></span>Shortest Path</div>
          </div>
          <div class="graph-canvas-wrap">
            <canvas id="graph-canvas" class="graph-canvas" aria-label="Graph visualization canvas"></canvas>
          </div>
          <div class="graph-canvas-hint">💡 Drag nodes to rearrange the graph</div>
          <div class="step-panel" id="step-panel">
            <div class="step-panel-header">
              <span class="step-badge" id="step-badge">Step 0</span>
              <span class="step-algo-tag" id="step-algo-tag">BFS</span>
            </div>
            <p class="step-explanation" id="step-explanation">Select an algorithm and press <strong>Start</strong> to begin. Drag nodes to rearrange the graph layout.</p>
          </div>
          <div class="traversal-section">
            <div class="traversal-label" id="traversal-label">Traversal Order</div>
            <div class="traversal-order" id="traversal-order"><span class="traversal-empty">Not started yet</span></div>
          </div>
          <div class="dijkstra-section hidden" id="dijkstra-section">
            <div class="traversal-label">Distance Table (from source)</div>
            <div class="complexity-table-wrap">
              <table class="complexity-table">
                <thead><tr><th>Node</th><th>Distance</th><th>Via</th></tr></thead>
                <tbody id="dijkstra-tbody"></tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
"""

target = '\n  </main>'
replacement = graph_section + target
new_content = content.replace(target, replacement, 1)

if new_content == content:
    print('ERROR: target not found!')
    print('Searching for </main>...')
    idx = content.find('</main>')
    print(f'Found at index: {idx}')
    print(repr(content[idx-20:idx+10]))
    sys.exit(1)

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(new_content)

lines = new_content.count('\n')
print(f'Success! Total lines approx: {lines}')
