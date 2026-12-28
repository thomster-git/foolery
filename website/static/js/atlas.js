/**
 * Project Atlas — Interactive Client Script
 * Features:
 *  1. Interactive Knowledge Graph Engine (Canvas rendering with dragging, tooltips, and click navigation)
 *  2. Real-Time Client Search Engine (Keyboard shortcuts /, Ctrl+K, search.json querying)
 *  3. Node Context Drawer (Slide-in panel for stub nodes: topics, themes, library items)
 */

document.addEventListener("DOMContentLoaded", () => {
  initGraphViewer();
  initSearchEngine();
  initMemberPaywallAuth();
  initAudioPlayer();
  initThemeSwitcher();
  initNodeDrawer();
  initImageLightbox();
  initLemonSqueezyOverlay();
  initLiveNavIndicator();
});

/* ============================================================
   1. Interactive Knowledge Graph Engine
   ============================================================ */

async function initGraphViewer() {
  const containers = document.querySelectorAll(".graph-canvas, #graph-canvas");
  if (!containers || containers.length === 0) return;

  try {
    const res = await fetch("/graph.json?v=1.11.2", { cache: "no-store" });
    if (!res.ok) return;
    const graphData = await res.json();

    if (!graphData || !graphData.nodes || graphData.nodes.length === 0) return;

    containers.forEach((container) => {
      const getValidAttr = (attr) => {
        const val = container.getAttribute(attr);
        return (val && !val.includes("{{")) ? val : null;
      };

      const focusId = getValidAttr("data-focus-id");
      const focusType = getValidAttr("data-focus-type");
      const focusTag = getValidAttr("data-focus-tag");
      const autoExpand = getValidAttr("data-auto-expand") === "true";

      renderCanvasGraph(container, graphData, focusId, focusType, focusTag, autoExpand);
    });
  } catch (err) {
    console.error("Failed to render Knowledge Graph:", err);
  }
}

function renderCanvasGraph(container, data, focusId = null, focusType = null, focusTag = null, autoExpand = false) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  container.appendChild(canvas);

  // Tooltip element
  const tooltip = document.createElement("div");
  tooltip.className = "graph-tooltip";
  tooltip.style.position = "absolute";
  tooltip.style.pointerEvents = "none";
  tooltip.style.display = "none";
  tooltip.style.background = "#1D1B18";
  tooltip.style.border = "1px solid #35312B";
  tooltip.style.borderRadius = "4px";
  tooltip.style.padding = "8px 12px";
  tooltip.style.color = "#F4F0E8";
  tooltip.style.fontSize = "12px";
  tooltip.style.zIndex = "10";
  tooltip.style.boxShadow = "0 4px 14px rgba(16, 15, 13, 0.35)";
  container.appendChild(tooltip);

  let width = (canvas.width = container.clientWidth || 800);
  let height = (canvas.height = container.clientHeight || 600);

  window.addEventListener("resize", () => {
    width = canvas.width = container.clientWidth || 800;
    height = canvas.height = container.clientHeight || 600;
  });

  const parentSection = container.closest(".graph-container") || container;
  const searchInput = parentSection.querySelector(".graph-search-input, #graph-search") || document.getElementById("graph-search");
  let searchQuery = "";
  if (searchInput) {
    searchInput.addEventListener("keyup", (e) => {
      searchQuery = e.target.value.toLowerCase().trim();
      if (searchQuery.length >= 2) {
        // Automatically expand any collapsed ancestor pillar/topic containing a matching child node
        const filteredById = new Map(filteredNodes.map(n => [n.id, n]));
        const expandAncestors = (nodeData, visited = new Set()) => {
          if (!nodeData || visited.has(nodeData.id)) return;
          visited.add(nodeData.id);
          const parentIds = [];
          if (nodeData.parentPillar) parentIds.push(nodeData.parentPillar);
          if (Array.isArray(nodeData.parentTopics)) {
            nodeData.parentTopics.forEach(pid => {
              if (!parentIds.includes(pid)) parentIds.push(pid);
            });
          }
          parentIds.forEach(pid => {
            const parentData = filteredById.get(pid);
            if (parentData) {
              expandAncestors(parentData, visited);
            }
            const parentNode = nodeMap.get(pid);
            if (parentNode && !parentNode.expanded) {
              const children = getCategoryChildren(parentNode.id);
              if (children.length > 0) {
                toggleCategoryExpansion(parentNode, children);
              }
            }
          });
        };

        const matchingChildren = filteredNodes.filter(n =>
          (n.parentPillar || (Array.isArray(n.parentTopics) && n.parentTopics.length > 0)) &&
          ((n.label && n.label.toLowerCase().includes(searchQuery)) ||
           (n.id && n.id.toLowerCase().includes(searchQuery)) ||
           (n.summary && n.summary.toLowerCase().includes(searchQuery)))
        );
        matchingChildren.forEach(child => expandAncestors(child));
      }
      if (e.key === "Enter" && searchQuery) {
        const match = nodes.find(n => n.label?.toLowerCase().includes(searchQuery) || n.id.toLowerCase().includes(searchQuery));
        if (match) {
          hoveredNode = match;
        }
      }
    });
  }

  const libraryTypes = ["book", "company", "course", "creator", "game", "hardware", "service", "software", "tool", "website", "documentation", "music", "tv-show"];

  // Filter for local neighborhood graph if focusId, focusType, or focusTag is specified
  let filteredNodes = [];
  let filteredEdges = [];

  if (focusId) {
    // Focused on a specific content item (e.g. article, topic, theme, project)
    const focusNodeObj = (data.nodes || []).find(n => n.id === focusId);
    const isTopicFocus = focusNodeObj && focusNodeObj.type === 'article-topic';
    const isThemeFocus = focusNodeObj && focusNodeObj.type === 'theme';

    const connectedNodeIds = new Set([focusId]);
    (data.edges || []).forEach(e => {
      const from = e.source || e.from;
      const to = e.target || e.to;
      if (from === focusId) connectedNodeIds.add(to);
      if (to === focusId) connectedNodeIds.add(from);
    });

    // Exclude raw tags and structural pillar/topic/theme wrappers from individual article/project graphs when substantive connections exist
    const hasSubstantiveConnections = !isTopicFocus && !isThemeFocus && (data.edges || []).some(e => {
      const from = e.source || e.from;
      const to = e.target || e.to;
      return (from === focusId || to === focusId) && e.relation !== 'tags' && e.relation !== 'pillar-member' && e.relation !== 'topic-article' && e.relation !== 'topic-project' && e.relation !== 'theme-article' && e.relation !== 'theme-topic';
    });

    filteredNodes = data.nodes.filter(n => {
      if (!connectedNodeIds.has(n.id)) return false;
      if (n.id === focusId) return true;
      if ((isTopicFocus || isThemeFocus) && (n.type === 'tag' || n.type === 'pillar' || n.id === 'hub-global')) return false;
      if (hasSubstantiveConnections && (n.type === 'tag' || n.type === 'pillar' || n.type === 'article-topic' || n.type === 'theme' || n.id === 'hub-global')) return false;
      return true;
    });

    const activeNodeIds = new Set(filteredNodes.map(n => n.id));
    filteredEdges = (data.edges || []).filter(e => {
      const from = e.source || e.from;
      const to = e.target || e.to;
      if (!activeNodeIds.has(from) || !activeNodeIds.has(to)) return false;
      if (isTopicFocus || isThemeFocus) return e.relation !== 'tags' && e.relation !== 'pillar-member';
      return !hasSubstantiveConnections || (e.relation !== 'tags' && e.relation !== 'pillar-member' && e.relation !== 'topic-article' && e.relation !== 'topic-project' && e.relation !== 'theme-article' && e.relation !== 'theme-topic');
    });

  } else if (focusTag) {
    // Focused on a specific tag page (#tag)
    const tagNodeId = `tag-${focusTag}`;
    const connectedNodeIds = new Set([tagNodeId]);
    (data.edges || []).forEach(e => {
      const from = e.source || e.from;
      const to = e.target || e.to;
      if (from === tagNodeId) connectedNodeIds.add(to);
      if (to === tagNodeId) connectedNodeIds.add(from);
    });

    filteredNodes = data.nodes.filter(n => connectedNodeIds.has(n.id));
    const activeNodeIds = new Set(filteredNodes.map(n => n.id));
    filteredEdges = (data.edges || []).filter(e => {
      const from = e.source || e.from;
      const to = e.target || e.to;
      return activeNodeIds.has(from) && activeNodeIds.has(to);
    });

  } else if (focusType === 'global' || focusType === 'full') {
    // Homepage Interactive Knowledge Graph & Full Digital Garden Map:
    // Center: "Thoms Foolery" (hub-global)
    // Ring 1 (Main Branch-Off): The 5 core site pillars:
    //   1. Articles (/articles/) -> expands into Article Topics -> individual Articles
    //   2. Tools (/tools/)
    //   3. Interests (/interests/)
    //   4. Professional Resume (/resume/)
    //   5. Workbench (/now/, /uses/, /wishlist/)
    const validGlobalTypes = new Set(['hub', 'pillar', 'article-topic', 'article', 'field-note', 'site-tool', 'interest', 'resume-item', 'workbench-item']);
    filteredNodes = data.nodes.filter(n => validGlobalTypes.has(n.type));

    // Ensure central hub exists even if loading an older cached graph.json
    if (!filteredNodes.some(n => n.id === 'hub-global')) {
      filteredNodes.unshift({
        id: 'hub-global',
        label: 'Thoms Foolery',
        type: 'hub',
        url: '/graph/',
        summary: 'The Digital Garden — Articles, Interactive Tools, Interests, Professional Resume, and Workbench.'
      });
    }

    const contentIds = new Set(filteredNodes.map(n => n.id));
    filteredEdges = (data.edges || []).filter(e => {
      const from = e.source || e.from;
      const to = e.target || e.to;
      return contentIds.has(from) && contentIds.has(to) && e.relation !== 'tags';
    });

    focusId = 'hub-global';

  } else if (focusType === 'article') {
    // Interactive Articles Knowledge Graph (/articles/):
    // Center: Articles -> Ring 1: Active Article Topics -> Expand on click into individual Articles & Field Notes
    const articleTopics = (data.nodes || []).filter(n => n.type === 'article-topic');
    const articleNodes = (data.nodes || []).filter(n => n.type === 'article' || n.type === 'field-note');
    const hubNodeId = 'hub-article';
    const hubNode = {
      id: hubNodeId,
      label: 'Articles',
      type: 'hub',
      url: '/articles/',
      summary: 'Long-form essays and Field Notes grouped by topic — click any topic to expand.'
    };

    filteredNodes = [hubNode, ...articleTopics, ...articleNodes];
    const allowedIds = new Set(filteredNodes.map(n => n.id));
    const topicIds = new Set(articleTopics.map(t => t.id));

    filteredEdges = [];
    articleTopics.forEach(t => {
      filteredEdges.push({
        source: hubNodeId,
        target: t.id,
        relation: 'site-pillar'
      });
    });

    // Fallback: attach any article without an active topic directly to the Articles hub
    articleNodes.forEach(a => {
      const hasTopic = Array.isArray(a.parentTopics) && a.parentTopics.some(tid => topicIds.has(tid));
      if (!hasTopic) {
        filteredEdges.push({
          source: hubNodeId,
          target: a.id,
          relation: 'hub-connection'
        });
      }
    });

    (data.edges || []).forEach(e => {
      const from = e.source || e.from;
      const to = e.target || e.to;
      if (allowedIds.has(from) && allowedIds.has(to) && e.relation !== 'tags') {
        filteredEdges.push(e);
      }
    });

    focusId = hubNodeId;

  } else if (focusType === 'topic') {
    // Interactive Topics Knowledge Graph (/topics/):
    // Center: Topics -> Ring 1: Active Topics -> Expand on click into essays, field notes, and projects
    const topicNodes = (data.nodes || []).filter(n => n.type === 'article-topic' || n.type === 'topic');
    const topicIds = new Set(topicNodes.map(t => t.id));
    const childNodes = (data.nodes || []).filter(n =>
      (n.type === 'article' || n.type === 'field-note' || n.type === 'project') &&
      Array.isArray(n.parentTopics) &&
      n.parentTopics.some(tid => topicIds.has(tid))
    );
    const hubNodeId = 'hub-topic';
    const hubNode = {
      id: hubNodeId,
      label: 'Topics',
      type: 'hub',
      url: '/topics/',
      summary: 'Subjects and domains organizing essays, field notes, and projects — click any topic to expand.'
    };

    filteredNodes = [hubNode, ...topicNodes, ...childNodes];
    const allowedIds = new Set(filteredNodes.map(n => n.id));
    filteredEdges = topicNodes.map(t => ({
      source: hubNodeId,
      target: t.id,
      relation: 'site-pillar'
    }));
    (data.edges || []).forEach(e => {
      const from = e.source || e.from;
      const to = e.target || e.to;
      if (allowedIds.has(from) && allowedIds.has(to) && e.relation !== 'tags') {
        filteredEdges.push(e);
      }
    });

    focusId = hubNodeId;

  } else if (focusType === 'theme') {
    // Interactive Themes Knowledge Graph (/themes/):
    // Center: Themes -> Ring 1: Published Themes -> Expand on click into essays, field notes, and projects
    const themeNodes = (data.nodes || []).filter(n => n.type === 'theme');
    const themeIds = new Set(themeNodes.map(t => t.id));
    const childNodes = (data.nodes || []).filter(n =>
      (n.type === 'article' || n.type === 'field-note' || n.type === 'project') &&
      Array.isArray(n.parentThemes) &&
      n.parentThemes.some(tid => themeIds.has(tid))
    );
    const hubNodeId = 'hub-theme';
    const hubNode = {
      id: hubNodeId,
      label: 'Themes',
      type: 'hub',
      url: '/themes/',
      summary: 'Overarching philosophical and personal themes — click any theme to expand its connected writing.'
    };

    filteredNodes = [hubNode, ...themeNodes, ...childNodes];
    const allowedIds = new Set(filteredNodes.map(n => n.id));
    filteredEdges = themeNodes.map(t => ({
      source: hubNodeId,
      target: t.id,
      relation: 'site-pillar'
    }));
    (data.edges || []).forEach(e => {
      const from = e.source || e.from;
      const to = e.target || e.to;
      if (allowedIds.has(from) && allowedIds.has(to) && e.relation !== 'tags') {
        filteredEdges.push(e);
      }
    });

    focusId = hubNodeId;

  } else if (focusType === 'field-note') {
    // Interactive Field Notes Bridge Map (/field-notes/):
    // Shows every Field Note plus the Essays & Resume Milestones they connect
    const noteNodes = (data.nodes || []).filter(n => n.type === 'field-note');
    const noteIds = new Set(noteNodes.map(n => n.id));
    const bridgeIds = new Set(noteIds);
    (data.edges || []).forEach(e => {
      const from = e.source || e.from;
      const to = e.target || e.to;
      if (e.relation === 'tags' || e.relation === 'topic-article' || e.relation === 'pillar-member') return;
      if (noteIds.has(from)) bridgeIds.add(to);
      if (noteIds.has(to)) bridgeIds.add(from);
    });

    const connectedNodes = (data.nodes || []).filter(n => bridgeIds.has(n.id) && n.type !== 'tag' && n.type !== 'pillar' && n.type !== 'article-topic' && n.type !== 'theme' && n.id !== 'hub-global');
    const hubNodeId = 'hub-field-note';
    const hubNode = {
      id: hubNodeId,
      label: 'Field Notes',
      type: 'hub',
      url: '/field-notes/',
      summary: 'Short lived-experience vignettes bridging resume milestones, essays, and topics.'
    };

    filteredNodes = [hubNode, ...connectedNodes];
    const allowedIds = new Set(filteredNodes.map(n => n.id));
    filteredEdges = noteNodes.map(n => ({
      source: hubNodeId,
      target: n.id,
      relation: 'hub-connection'
    }));
    (data.edges || []).forEach(e => {
      const from = e.source || e.from;
      const to = e.target || e.to;
      if (allowedIds.has(from) && allowedIds.has(to) && e.relation !== 'tags' && e.relation !== 'topic-article' && e.relation !== 'pillar-member') {
        filteredEdges.push(e);
      }
    });
    focusId = hubNodeId;

  } else if (focusType) {
    // Category index pages (e.g. /projects/, /library/)
    let baseNodes;
    let hubTitle = "Hub";
    if (focusType === "library") {
      baseNodes = data.nodes.filter(n => libraryTypes.includes(n.type));
      hubTitle = "Library";
    } else {
      baseNodes = data.nodes.filter(n => n.type === focusType);
      hubTitle = focusType.charAt(0).toUpperCase() + focusType.slice(1) + (focusType.endsWith('s') ? '' : 's');
    }
    
    const hubNodeId = `hub-${focusType}`;
    const hubNode = {
      id: hubNodeId,
      label: hubTitle,
      type: "hub",
      url: `/${focusType === 'library' ? 'library' : focusType + 's'}/`,
      summary: `Central hub for all ${hubTitle}`
    };
    
    filteredNodes = [hubNode, ...baseNodes];
    filteredEdges = baseNodes.map(n => ({
      source: hubNodeId,
      target: n.id,
      relation: 'hub-connection'
    }));
    focusId = hubNodeId;
  } else {
    const validGlobalTypes = new Set(['hub', 'pillar', 'article-topic', 'article', 'field-note', 'site-tool', 'interest', 'resume-item', 'workbench-item']);
    filteredNodes = data.nodes.filter(n => validGlobalTypes.has(n.type));
    const cIds = new Set(filteredNodes.map(n => n.id));
    filteredEdges = (data.edges || []).filter(e => {
      const from = e.source || e.from;
      const to = e.target || e.to;
      return cIds.has(from) && cIds.has(to) && e.relation !== 'tags';
    });
  }

  let nodes = [];
  let nodeMap = new Map();
  let links = [];

  // Safe URL resolver to prevent 404s
  const resolveUrl = (n) => {
    if (n.url) return n.url;
    if (n.id === 'hub-global') return '/graph/';
    if (libraryTypes.includes(n.type)) {
      const libPlural = ["hardware", "software", "music", "documentation"].includes(n.type) ? n.type : `${n.type}s`;
      return `/library/${libPlural}/${n.id}`;
    }
    return `/${n.type}s/${n.id}`;
  };

  // Find all child nodes belonging to a main pillar, article topic, theme, or legacy category
  function getCategoryChildren(catId) {
    const byParent = filteredNodes.filter(n =>
      n.id !== catId &&
      (n.parentPillar === catId ||
       (Array.isArray(n.parentTopics) && n.parentTopics.includes(catId)) ||
       (Array.isArray(n.parentThemes) && n.parentThemes.includes(catId)))
    );
    if (byParent.length > 0) {
      return byParent;
    }

    const connectedEdges = (data.edges || []).filter(e => {
      const from = e.source?.id || e.source || e.from?.id || e.from;
      const to = e.target?.id || e.target || e.to?.id || e.to;
      return (from === catId || to === catId) && e.relation !== 'tags' && e.relation !== 'site-pillar';
    });
    const childIds = new Set(connectedEdges.map(e => {
      const from = e.source?.id || e.source || e.from?.id || e.from;
      const to = e.target?.id || e.target || e.to?.id || e.to;
      return from === catId ? to : from;
    }));
    return (data.nodes || []).filter(n =>
      childIds.has(n.id) &&
      n.id !== catId &&
      n.id !== 'hub-global' &&
      n.type !== 'pillar'
    );
  }

  // Synchronize links for all currently visible nodes in the graph
  function syncLinksForVisibleNodes() {
    const visibleIds = new Set(nodes.map(n => n.id));
    const newLinks = [];
    const seen = new Set();

    filteredEdges.forEach(e => {
      const fromId = e.source?.id || e.source || e.from?.id || e.from;
      const toId = e.target?.id || e.target || e.to?.id || e.to;
      if (visibleIds.has(fromId) && visibleIds.has(toId)) {
        const sourceNode = nodeMap.get(fromId);
        const targetNode = nodeMap.get(toId);
        if (sourceNode && targetNode) {
          const key = fromId < toId ? `${fromId}-${toId}` : `${toId}-${fromId}`;
          if (!seen.has(key)) {
            seen.add(key);
            newLinks.push({
              source: sourceNode,
              target: targetNode,
              relation: e.relation || 'connected'
            });
          }
        }
      }
    });

    links = newLinks;
  }

  function collapseNodeRecursive(targetNode) {
    if (!targetNode || !targetNode.expanded) return;
    targetNode.expanded = false;
    const toRemove = targetNode.spawnedNodeIds || [];
    targetNode.spawnedNodeIds = [];

    toRemove.forEach(id => {
      const stillClaimed = nodes.some(n => n !== targetNode && n.expanded && (n.spawnedNodeIds || []).includes(id));
      if (!stillClaimed) {
        const childNode = nodeMap.get(id);
        if (childNode && childNode.expanded) {
          collapseNodeRecursive(childNode);
        }
        nodes = nodes.filter(n => n.id !== id);
        nodeMap.delete(id);
      }
    });
  }

  function toggleCategoryExpansion(catNode, children) {
    const cx = width / 2;
    const cy = height / 2;

    if (!catNode.expanded) {
      // EXPAND: sprout child nodes outward from the pillar/topic bubble
      catNode.expanded = true;
      const count = children.length;
      const baseAngle = Math.atan2(catNode.y - cy, catNode.x - cx);
      const spread = Math.min(Math.PI * 1.05, Math.PI * 0.16 * Math.max(2, count));
      const startAngle = count > 1 ? baseAngle - spread / 2 : baseAngle;
      const angleStep = count > 1 ? spread / (count - 1) : 0;

      const spawnedIds = [];

      children.forEach((child, i) => {
        spawnedIds.push(child.id);
        let childNode = nodeMap.get(child.id);

        if (!childNode) {
          const childAngle = count === 1 ? baseAngle : startAngle + i * angleStep;
          const dist = 115 + (i % 3) * 24; // Staggered radial distance for clean label legibility
          const isChildExpandable = child.type === 'pillar' || child.type === 'article-topic' || child.type === 'topic' || child.type === 'theme';
          const childSubItems = isChildExpandable ? getCategoryChildren(child.id) : [];
          childNode = {
            ...child,
            url: resolveUrl(child),
            x: Math.max(40, Math.min(width - 140, catNode.x + Math.cos(childAngle) * dist)),
            y: Math.max(36, Math.min(height - 36, catNode.y + Math.sin(childAngle) * dist)),
            vx: Math.cos(childAngle) * 0.1,
            vy: Math.sin(childAngle) * 0.1,
            radius: child.type === 'article-topic' ? 14 : (child.type === 'article' ? 12 : 11),
            isFocused: false,
            expanded: false,
            displayCount: childSubItems.length,
            spawnedNodeIds: []
          };
          nodes.push(childNode);
          nodeMap.set(child.id, childNode);
        }
      });

      catNode.spawnedNodeIds = spawnedIds;
      syncLinksForVisibleNodes();

    } else {
      // COLLAPSE: recursively retract children (and any expanded sub-topics) back into the parent bubble
      collapseNodeRecursive(catNode);
      syncLinksForVisibleNodes();
    }
  }

  function buildInitialGraph() {
    const cx = width / 2;
    const cy = height / 2;
    const minDim = Math.min(width, height);
    const isGlobalOrFull = focusType === 'global' || focusType === 'full';
    const isArticlesTopicView = focusType === 'article' && filteredNodes.some(n => n.type === 'article-topic');
    const isTopicsIndexView = focusType === 'topic' && filteredNodes.some(n => n.type === 'article-topic' || n.type === 'topic');
    const isThemesIndexView = focusType === 'theme' && filteredNodes.some(n => n.type === 'theme');
    const isExpandableCategoryIndex = isArticlesTopicView || isTopicsIndexView || isThemesIndexView;

    // Layout hierarchy rings:
    // Center (Ring 0): Thoms Foolery (hub-global), Articles (hub-article), Topics (hub-topic), Themes (hub-theme), or focusId node
    // Ring 1: Main Site Pillars (global/full), Active Topics (/articles/, /topics/), or Published Themes (/themes/)
    // Ring 2: Individual child nodes (collapsed inside their pillar/topic/theme by default on index views)
    const ring1 = [];
    const ring2 = [];
    let centerNode = null;

    filteredNodes.forEach(n => {
      if (n.id === focusId) {
        centerNode = n;
      } else if (
        isGlobalOrFull
          ? n.type === 'pillar'
          : (isArticlesTopicView || isTopicsIndexView
              ? (n.type === 'article-topic' || n.type === 'topic')
              : (isThemesIndexView
                  ? n.type === 'theme'
                  : (n.type === 'pillar' || n.type === 'article-topic' || n.type === 'topic' || n.type === 'theme')))
      ) {
        ring1.push(n);
      } else {
        ring2.push(n);
      }
    });

    const r1 = Math.max(125, minDim * 0.28);
    const r2 = Math.max(200, minDim * 0.44);

    nodes = [];

    if (centerNode) {
      nodes.push({
        ...centerNode,
        url: resolveUrl(centerNode),
        x: cx,
        y: cy,
        vx: 0,
        vy: 0,
        radius: centerNode.id === 'hub-global' ? 24 : 18,
        isFocused: true,
        expanded: false
      });
    }

    // Position Ring 1 pillars/topics/themes evenly (balanced diagonal compass quadrants when 4)
    ring1.forEach((n, i) => {
      const angle = ring1.length === 4
        ? (-Math.PI * 0.75) + i * (Math.PI / 2)
        : (i / Math.max(1, ring1.length)) * Math.PI * 2 - Math.PI / 2;
      const children = getCategoryChildren(n.id);
      const xScale = ring1.length >= 8 ? 1.32 : 1.18;
      const yScale = ring1.length >= 8 ? 1.05 : 0.92;
      nodes.push({
        ...n,
        url: resolveUrl(n),
        x: cx + Math.cos(angle) * (r1 * xScale),
        y: cy + Math.sin(angle) * (r1 * yScale),
        vx: (Math.random() - 0.5) * 0.08,
        vy: (Math.random() - 0.5) * 0.08,
        radius: n.type === 'pillar' ? 16 : 14,
        isFocused: false,
        expanded: false,
        displayCount: children.length,
        spawnedNodeIds: []
      });
    });

    // In global/full graph and category-grouped index views (/articles/, /topics/, /themes/), child nodes start neatly tucked inside their parent nodes.
    // In specific single-item/tag views (or for untagged fallback articles), ring2 nodes are shown immediately.
    if (!isGlobalOrFull) {
      let visibleRing2 = ring2;
      if (isArticlesTopicView || isTopicsIndexView) {
        visibleRing2 = ring2.filter(n => !Array.isArray(n.parentTopics) || n.parentTopics.length === 0);
      } else if (isThemesIndexView) {
        visibleRing2 = ring2.filter(n => !Array.isArray(n.parentThemes) || n.parentThemes.length === 0);
      }

      visibleRing2.forEach((n, i) => {
        const angle = (i / Math.max(1, visibleRing2.length)) * Math.PI * 2 + Math.PI / 4;
        nodes.push({
          ...n,
          url: resolveUrl(n),
          x: cx + Math.cos(angle) * r2,
          y: cy + Math.sin(angle) * r2,
          vx: (Math.random() - 0.5) * 0.15,
          vy: (Math.random() - 0.5) * 0.15,
          radius: n.type === 'article' ? 14 : 11,
          isFocused: false,
          expanded: false
        });
      });
    }

    nodeMap = new Map(nodes.map(n => [n.id, n]));
    syncLinksForVisibleNodes();

    if (autoExpand && isGlobalOrFull) {
      const pillarNodes = nodes.filter(n => n.type === 'pillar');
      pillarNodes.forEach(pillarNode => {
        const children = getCategoryChildren(pillarNode.id);
        if (children.length > 0 && !pillarNode.expanded) {
          toggleCategoryExpansion(pillarNode, children);
        }
      });

      // Run a brief initial relaxation pass so all expanded nodes start cleanly separated
      for (let step = 0; step < 30; step++) {
        for (let i = 0; i < nodes.length; i++) {
          for (let j = i + 1; j < nodes.length; j++) {
            const a = nodes[i];
            const b = nodes[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dist = Math.hypot(dx, dy) || 1;
            const minDist = a.radius + b.radius + 54;
            if (dist < minDist) {
              const force = ((minDist - dist) / minDist) * 0.35;
              const nx = (dx / dist) * force;
              const ny = (dy / dist) * force;
              if (!a.isFocused && a.type !== 'pillar') {
                a.x = Math.max(36, Math.min(width - 135, a.x - nx));
                a.y = Math.max(36, Math.min(height - 36, a.y - ny));
              }
              if (!b.isFocused && b.type !== 'pillar') {
                b.x = Math.max(36, Math.min(width - 135, b.x + nx));
                b.y = Math.max(36, Math.min(height - 36, b.y + ny));
              }
            }
          }
        }
      }
    }
  }

  buildInitialGraph();

  function resetGraphLayout() {
    searchQuery = "";
    if (searchInput) searchInput.value = "";
    hoveredNode = null;
    draggedNode = null;
    if (tooltip) tooltip.style.display = "none";
    buildInitialGraph();
  }

  const resetBtn = parentSection.querySelector(".graph-reset-btn, #graph-reset-btn") || document.getElementById("graph-reset-btn");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      resetGraphLayout();
    });
  }

  let hoveredNode = null;
  let draggedNode = null;
  let mouseDownTime = 0;
  let mouseDownPos = { x: 0, y: 0 };
  let isDraggingNode = false;

  canvas.addEventListener("mousedown", (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    mouseDownTime = Date.now();
    mouseDownPos = { x: e.clientX, y: e.clientY };
    isDraggingNode = false;

    draggedNode = nodes.find(n => {
      const dx = n.x - mx;
      const dy = n.y - my;
      return Math.sqrt(dx * dx + dy * dy) < n.radius + 20;
    });
  });

  // Types that open the drawer panel instead of full-page navigation
  const drawerTypes = new Set(["topic", "theme", "collection", "book", "hardware", "tool", "creator", "game", "service", "software", "website", "project", "library"]);

  // Human-readable type labels for tooltips
  const typeDisplayNames = {
    hub: "Digital Garden Hub",
    pillar: "Main Site Section",
    "article-topic": "Topic",
    topic: "Topic",
    theme: "Theme",
    article: "Published Article",
    "field-note": "Field Note",
    project: "Project",
    "site-tool": "Interactive Tool",
    interest: "Curiosity & Interest",
    "resume-item": "Professional Resume",
    "workbench-item": "Workbench"
  };

  canvas.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    const moveDist = Math.hypot(e.clientX - mouseDownPos.x, e.clientY - mouseDownPos.y);
    if (moveDist > 5) {
      isDraggingNode = true;
    }

    if (draggedNode) {
      const prevX = draggedNode.x;
      const prevY = draggedNode.y;
      draggedNode.x = mx;
      draggedNode.y = my;

      const deltaX = draggedNode.x - prevX;
      const deltaY = draggedNode.y - prevY;

      // Elastic Spring Propagation to directly connected neighbor nodes
      links.forEach(l => {
        if (l.source === draggedNode) {
          l.target.x += deltaX * 0.35;
          l.target.y += deltaY * 0.35;
        } else if (l.target === draggedNode) {
          l.source.x += deltaX * 0.35;
          l.source.y += deltaY * 0.35;
        }
      });
    }

    hoveredNode = nodes.find(n => {
      const dx = n.x - mx;
      const dy = n.y - my;
      return Math.sqrt(dx * dx + dy * dy) < n.radius + 20;
    });

    canvas.style.cursor = hoveredNode ? (isDraggingNode ? "grabbing" : "pointer") : "default";

    if (hoveredNode && !isDraggingNode) {
      tooltip.style.display = "block";
      tooltip.style.left = (mx + 15) + "px";
      tooltip.style.top = (my - 10) + "px";
      const isDrawerType = drawerTypes && drawerTypes.has(hoveredNode.type);
      const isExpandable = !hoveredNode.isFocused && (hoveredNode.type === 'pillar' || hoveredNode.type === 'article-topic' || hoveredNode.type === 'topic' || hoveredNode.type === 'theme');
      const children = isExpandable ? getCategoryChildren(hoveredNode.id) : [];

      let actionText = '';
      if (isExpandable && children.length > 0) {
        const unitLabel = hoveredNode.type === 'article-topic' || hoveredNode.type === 'topic'
          ? (children.length === 1 ? 'item' : 'items')
          : (hoveredNode.type === 'theme'
            ? (children.length === 1 ? 'connected item' : 'connected items')
            : (hoveredNode.id === 'pillar-articles' ? (children.length === 1 ? 'topic' : 'topics') : 'connected items'));
        actionText = hoveredNode.expanded
          ? `Click to collapse (${children.length}) ▲`
          : `Click to expand ${children.length} ${unitLabel} ▼`;
      } else if (hoveredNode.type === 'article') {
        actionText = 'Click to read article →';
      } else if (hoveredNode.type === 'field-note') {
        actionText = 'Click to read field note →';
      } else if (hoveredNode.type === 'project') {
        actionText = 'Click to view project →';
      } else if (hoveredNode.type === 'site-tool') {
        actionText = 'Click to launch tool →';
      } else if (hoveredNode.type === 'interest') {
        actionText = 'Click to explore interest →';
      } else if (hoveredNode.type === 'resume-item') {
        actionText = 'Click to view on Resume →';
      } else if (hoveredNode.type === 'workbench-item') {
        actionText = 'Click to open Workbench page →';
      } else if (isDrawerType) {
        actionText = 'Click to preview in panel ↗';
      } else {
        actionText = 'Click to view page →';
      }

      const typeBadgeLabel = typeDisplayNames[hoveredNode.type] || hoveredNode.type;
      const dblClickLabel = (hoveredNode.type === 'article-topic' || hoveredNode.type === 'topic')
        ? 'Double-click to open topic page'
        : (hoveredNode.type === 'theme' ? 'Double-click to open theme page' : 'Double-click to open section page');

      tooltip.innerHTML = `
        <div style="font-weight:600; color:#F4F0E8; font-size:13px;">${escapeHtml(hoveredNode.label || hoveredNode.id)}</div>
        <div style="font-family:'IBM Plex Mono',monospace; font-size:10px; text-transform:uppercase; letter-spacing:0.04em; color:#E57A44; margin-top:2px; font-weight:600;">${escapeHtml(typeBadgeLabel)}</div>
        ${hoveredNode.summary ? `<div style="font-size:11px; color:#B5ADA0; margin-top:4px; line-height:1.45;">${escapeHtml(hoveredNode.summary.slice(0, 120))}${hoveredNode.summary.length > 120 ? '...' : ''}</div>` : ''}
        <div style="font-family:'IBM Plex Mono',monospace; font-size:10px; color:#62B088; margin-top:6px; font-weight:600;">${actionText}</div>
        ${isExpandable && hoveredNode.url ? `<div style="font-size:10px; color:#9C9486; margin-top:2px;">${dblClickLabel}</div>` : ''}
      `;
    } else {
      tooltip.style.display = "none";
    }
  });

  window.addEventListener("mouseup", () => {
    draggedNode = null;
  });

  canvas.addEventListener("click", (e) => {
    const clickDuration = Date.now() - mouseDownTime;
    const moveDist = Math.hypot(e.clientX - mouseDownPos.x, e.clientY - mouseDownPos.y);

    // Only act on quick click without dragging (distance < 15px and duration < 800ms)
    if (hoveredNode && moveDist < 15 && clickDuration < 800) {
      if (hoveredNode.id === 'hub-global') {
        if (focusType === 'global') {
          window.location.href = '/graph/';
        } else {
          openNodeDrawer(hoveredNode);
        }
      } else if (!hoveredNode.isFocused && (hoveredNode.type === 'pillar' || hoveredNode.type === 'article-topic' || hoveredNode.type === 'topic' || hoveredNode.type === 'theme')) {
        const children = getCategoryChildren(hoveredNode.id);
        if (children.length > 0) {
          toggleCategoryExpansion(hoveredNode, children);
        } else if (hoveredNode.url) {
          window.location.href = hoveredNode.url;
        } else {
          openNodeDrawer(hoveredNode);
        }
      } else if (hoveredNode.url && ['article', 'field-note', 'project', 'site-tool', 'interest', 'resume-item', 'workbench-item'].includes(hoveredNode.type)) {
        window.location.href = hoveredNode.url;
      } else if (drawerTypes.has(hoveredNode.type)) {
        openNodeDrawer(hoveredNode);
      } else if (hoveredNode.url) {
        window.location.href = hoveredNode.url;
      } else {
        openNodeDrawer(hoveredNode);
      }
    }
  });

  canvas.addEventListener("dblclick", () => {
    if (hoveredNode) {
      if (hoveredNode.url) {
        window.location.href = hoveredNode.url;
      } else {
        openNodeDrawer(hoveredNode);
      }
    }
  });

  function animate() {
    ctx.clearRect(0, 0, width, height);

    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const textColorPrimary = isDark ? "#F4F0E8" : "#181613";
    const textColorSecondary = isDark ? "#B5ADA0" : "#4E4940";
    const innerCenterFill = isDark ? "#1D1B18" : "#FAF8F3";

    // Subtle cartographic survey grid inside graph canvas
    ctx.strokeStyle = isDark ? "rgba(244, 240, 232, 0.032)" : "rgba(99, 93, 82, 0.065)";
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    const activeNode = hoveredNode || draggedNode;
    const activeNeighborSet = new Set();
    if (activeNode) {
      links.forEach(l => {
        if (l.source === activeNode) activeNeighborSet.add(l.target);
        if (l.target === activeNode) activeNeighborSet.add(l.source);
      });
    }

    // Draw cartographic ink links
    links.forEach(l => {
      const isConnectedToActive = activeNode && (l.source === activeNode || l.target === activeNode);

      let isSourceMatch = false;
      let isTargetMatch = false;
      if (searchQuery) {
          isSourceMatch = (l.source.label && l.source.label.toLowerCase().includes(searchQuery)) ||
                          (l.source.id && l.source.id.toLowerCase().includes(searchQuery)) ||
                          (l.source.type && l.source.type.toLowerCase().includes(searchQuery));
          isTargetMatch = (l.target.label && l.target.label.toLowerCase().includes(searchQuery)) ||
                          (l.target.id && l.target.id.toLowerCase().includes(searchQuery)) ||
                          (l.target.type && l.target.type.toLowerCase().includes(searchQuery));
      }
      const isLinkDimmed = (activeNode && !isConnectedToActive) || (searchQuery && !(isSourceMatch || isTargetMatch));

      ctx.beginPath();
      ctx.moveTo(l.source.x, l.source.y);
      ctx.lineTo(l.target.x, l.target.y);

      if (isConnectedToActive) {
        ctx.strokeStyle = isDark ? "rgba(229, 122, 68, 0.9)" : "rgba(166, 58, 14, 0.82)";
        ctx.lineWidth = 2.1;
      } else {
        ctx.strokeStyle = isLinkDimmed
          ? (isDark ? "rgba(156, 148, 134, 0.08)" : "rgba(99, 93, 82, 0.08)")
          : (isDark ? "rgba(156, 148, 134, 0.34)" : "rgba(99, 93, 82, 0.28)");
        ctx.lineWidth = l.relation === 'site-pillar' ? 1.6 : 1.1;
      }
      ctx.stroke();
    });

    // Soft node-node repulsion to prevent overlap and maintain label legibility
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i];
        const b = nodes[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy) || 1;
        const minDist = a.radius + b.radius + 54;
        if (dist < minDist) {
          const force = ((minDist - dist) / minDist) * 0.2;
          const nx = (dx / dist) * force;
          const ny = (dy / dist) * force;
          if (a !== draggedNode && !a.isFocused) {
            a.x -= nx;
            a.y -= ny;
          }
          if (b !== draggedNode && !b.isFocused) {
            b.x += nx;
            b.y += ny;
          }
        }
      }
    }

    // Sort nodes to ensure proper z-index (drawn from bottom to top)
    nodes.sort((a, b) => {
      const getLayer = n => n.id === 'hub-global' ? 3 : (n.type === 'pillar' || n.type === 'hub' || n.type === 'article-topic' || n.type === 'topic' || n.type === 'theme' ? 2 : 1);
      return getLayer(a) - getLayer(b);
    });

    // Cartographic ink resolver matching each of the 5 main pillars and their children
    function getNodeColor(n) {
      if (n.id === 'hub-global' || n.type === 'hub') return isDark ? "#E57A44" : "#A63A0E"; // Kiln Copper
      if (n.id === 'pillar-articles' || n.type === 'article-topic' || n.type === 'article') return isDark ? "#6BA6B5" : "#265968"; // Atlantic Teal
      if (n.id === 'pillar-tools' || n.type === 'site-tool' || n.type === 'project') return isDark ? "#DF8653" : "#BD4B19"; // Workshop Terracotta
      if (n.id === 'pillar-interests' || n.type === 'interest' || n.type === 'topic') return isDark ? "#62B088" : "#286448"; // Spruce Moss
      if (n.id === 'pillar-resume' || n.type === 'resume-item' || n.type === 'field-note' || n.type === 'theme') return isDark ? "#DFA03A" : "#94600A"; // Aged Brass
      if (n.id === 'pillar-workbench' || n.type === 'workbench-item') return isDark ? "#D98A7C" : "#7A3842"; // Garnet Hardwood
      return isDark ? "#9C9486" : "#635D52";
    }

    // Update & draw nodes
    nodes.forEach(n => {
      if (!n.isFocused && n !== draggedNode) {
        if (n === hoveredNode) {
          n.vx *= 0.5;
          n.vy *= 0.5;
        }
        n.x += n.vx;
        n.y += n.vy;

        const pad = n.radius + 24;
        if (n.x < pad) { n.x = pad; n.vx = Math.abs(n.vx); }
        else if (n.x > width - pad) { n.x = width - pad; n.vx = -Math.abs(n.vx); }
        if (n.y < pad) { n.y = pad; n.vy = Math.abs(n.vy); }
        else if (n.y > height - pad) { n.y = height - pad; n.vy = -Math.abs(n.vy); }
      }

      const isActive = n === activeNode;
      const isNeighbor = activeNeighborSet.has(n);

      let isSearchMatch = false;
      if (searchQuery) {
        isSearchMatch = (n.label && n.label.toLowerCase().includes(searchQuery)) ||
                        (n.id && n.id.toLowerCase().includes(searchQuery)) ||
                        (n.type && n.type.toLowerCase().includes(searchQuery));
      }

      const isDimmed = (activeNode && !isActive && !isNeighbor) || (searchQuery && !isSearchMatch);
      const isSearchHighlight = searchQuery && isSearchMatch;

      ctx.globalAlpha = isDimmed ? 0.18 : 1.0;

      const r = (isActive || isSearchHighlight) ? n.radius + 3 : isNeighbor ? n.radius + 1.5 : n.radius;
      const nodeColor = getNodeColor(n);

      ctx.beginPath();
      ctx.arc(n.x, n.y, r, 0, Math.PI * 2);

      if (isActive || isSearchHighlight) {
        ctx.fillStyle = nodeColor;
        ctx.shadowColor = nodeColor;
        ctx.shadowBlur = 8;
      } else if (isNeighbor) {
        ctx.fillStyle = nodeColor;
        ctx.shadowBlur = 0;
      } else if (n.isFocused) {
        ctx.fillStyle = isDark ? "#E57A44" : "#A63A0E";
        ctx.shadowBlur = 0;
      } else {
        ctx.fillStyle = nodeColor;
        ctx.shadowBlur = 0;
      }
      ctx.fill();
      ctx.shadowBlur = 0;

      // Crisp survey point center pinhole for hub, pillar, topic, and theme nodes
      if ((n.type === 'hub' || n.type === 'pillar' || n.type === 'article-topic' || n.type === 'topic' || n.type === 'theme' || n.isFocused) && r >= 6) {
        ctx.beginPath();
        ctx.arc(n.x, n.y, Math.max(2, r * 0.36), 0, Math.PI * 2);
        ctx.fillStyle = innerCenterFill;
        ctx.fill();
      }

      // Category expansion indicator ring
      if (n.expanded) {
        ctx.strokeStyle = nodeColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(n.x, n.y, r + 4.5, 0, Math.PI * 2);
        ctx.stroke();
      } else if (n.displayCount > 0) {
        ctx.strokeStyle = isDark ? "rgba(229, 122, 68, 0.55)" : "rgba(166, 58, 14, 0.45)";
        ctx.lineWidth = 1.4;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.arc(n.x, n.y, r + 4.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Label text: truncate long leaf titles when not active to prevent canvas clutter (keep full topic/theme/pillar names)
      let labelText = n.label || n.title || n.id;
      const maxLabelLen = (n.type === 'article-topic' || n.type === 'topic' || n.type === 'theme' || n.type === 'pillar') ? 34 : 28;
      if (!isActive && labelText.length > maxLabelLen) {
        labelText = labelText.slice(0, maxLabelLen - 2) + "…";
      }
      if (!n.expanded && n.displayCount > 0) {
        labelText += ` (${n.displayCount})`;
      }

      // Node label with Newsreader / IBM Plex Sans hierarchy
      if (isActive) {
        ctx.fillStyle = textColorPrimary;
        ctx.font = "600 14.5px 'IBM Plex Sans', system-ui, sans-serif";
      } else if (n.isFocused || n.type === 'hub') {
        ctx.fillStyle = textColorPrimary;
        ctx.font = "600 15.5px Newsreader, Georgia, serif";
      } else if (n.type === 'pillar' || n.type === 'article-topic' || n.type === 'topic' || n.type === 'theme') {
        ctx.fillStyle = textColorPrimary;
        ctx.font = "600 13.5px 'IBM Plex Sans', system-ui, sans-serif";
      } else if (isNeighbor) {
        ctx.fillStyle = nodeColor;
        ctx.font = "600 12.5px 'IBM Plex Sans', system-ui, sans-serif";
      } else {
        ctx.fillStyle = textColorSecondary;
        ctx.font = "12px 'IBM Plex Sans', system-ui, sans-serif";
      }

      ctx.fillText(labelText, n.x + r + 8, n.y + 4);
      ctx.globalAlpha = 1.0;
    });

    requestAnimationFrame(animate);
  }

  animate();
}

/* ============================================================
   2. Real-Time Client Search Engine
   ============================================================ */

let searchIndexData = null;

async function initSearchEngine() {
  const trigger = document.getElementById("search-trigger");
  const modal = document.getElementById("search-modal");
  const overlay = document.getElementById("search-overlay");
  const closeBtn = document.getElementById("search-close");
  const input = document.getElementById("search-input");
  const resultsContainer = document.getElementById("search-results");

  if (!modal || !input) return;

  function openSearch() {
    modal.removeAttribute("hidden");
    input.focus();
    input.select();
    loadSearchIndex();
  }

  function closeSearch() {
    modal.setAttribute("hidden", "true");
    input.value = "";
    if (resultsContainer) {
      resultsContainer.innerHTML = '<div class="search-hint">Type a query to search across the entire Knowledge Graph...</div>';
    }
  }

  if (trigger) trigger.addEventListener("click", openSearch);
  if (overlay) overlay.addEventListener("click", closeSearch);
  if (closeBtn) closeBtn.addEventListener("click", closeSearch);

  // Keyboard Shortcuts: '/' or 'Ctrl+K' / 'Cmd+K'
  window.addEventListener("keydown", (e) => {
    if (e.key === "/" && document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "TEXTAREA") {
      e.preventDefault();
      openSearch();
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (modal.hasAttribute("hidden")) openSearch();
      else closeSearch();
    } else if (e.key === "Escape" && !modal.hasAttribute("hidden")) {
      closeSearch();
    }
  });

  input.addEventListener("input", (e) => {
    const query = e.target.value.trim().toLowerCase();
    performSearch(query, resultsContainer);
  });
}

async function loadSearchIndex() {
  if (searchIndexData) return;
  try {
    const res = await fetch("/search.json");
    if (res.ok) {
      searchIndexData = await res.json();
    }
  } catch (err) {
    console.error("Failed to load search index:", err);
  }
}

function performSearch(query, container) {
  if (!container) return;

  if (!query || query.length === 0) {
    container.innerHTML = '<div class="search-hint">Type a query to search across the entire Knowledge Graph...</div>';
    return;
  }

  if (!searchIndexData || searchIndexData.length === 0) {
    container.innerHTML = '<div class="search-hint">Loading search index...</div>';
    return;
  }

  const results = searchIndexData.filter(item => {
    const titleMatch = (item.title || "").toLowerCase().includes(query);
    const summaryMatch = (item.summary || "").toLowerCase().includes(query);
    const typeMatch = (item.type || "").toLowerCase().includes(query);
    const tagMatch = (item.tags || []).some(t => t.toLowerCase().includes(query));
    return titleMatch || summaryMatch || typeMatch || tagMatch;
  }).slice(0, 10);

  if (results.length === 0) {
    container.innerHTML = `<div class="search-hint">No results found for "${escapeHtml(query)}"</div>`;
    return;
  }

  container.innerHTML = results.map(item => {
    const libraryTypes = ["book", "company", "course", "creator", "game", "hardware", "service", "software", "tool", "website", "documentation", "music", "tv-show"];
    const targetUrl = item.url || (libraryTypes.includes(item.type) ? `/library/${item.type}s/${item.id}` : `/${item.type}s/${item.id}`);
    return `
    <a href="${targetUrl}" class="search-result-item">
      <div class="title">
        <span>${escapeHtml(item.title || item.id)}</span>
        <span class="type-badge">${escapeHtml(item.type || 'item')}</span>
      </div>
      <div class="summary">${escapeHtml(item.summary || '')}</div>
    </a>
  `;
  }).join("\n");
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/* ============================================================
   3. Member Paywall Test Authentication (30-Day Token)
   ============================================================ */

function initMemberPaywallAuth(container = document) {
  const paywallCard = container.querySelector("#paywall-card");
  const gatedContent = container.querySelector("#gated-full-content, .gated-full-content");
  const unlockBtn = container.querySelector("#btn-unlock-test, #passcode-submit-btn");
  const passInput = container.querySelector("#passcode-input");
  const authError = container.querySelector("#auth-error");
  const teaserContent = container.querySelector("#teaser-content");

  if (!paywallCard || !gatedContent) return;

  const unlockGatedContent = () => {
    paywallCard.style.display = "none";
    gatedContent.classList.remove("premium-blur");
    gatedContent.style.filter = "";
    gatedContent.style.maxHeight = "";
    gatedContent.style.opacity = "";
    if (teaserContent) teaserContent.style.display = "none";
    if (authError) authError.style.display = "none";
  };

  const cyrb53 = (str, seed = 0) => {
    let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
    for (let i = 0, ch; i < str.length; i++) {
      ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
    h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
    h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return 4294967296 * (2097151 & h2) + (h1 >>> 0);
  };

  const SECRET = "AtlasPass2026";

  const validateToken = (token) => {
    if (!token) return false;
    const cleaned = token.trim();
    if (!cleaned.startsWith("Atlas-")) return false;
    try {
      const b64 = cleaned.replace("Atlas-", "");
      const obj = JSON.parse(atob(b64));
      if (!obj.e || !obj.s) return false;
      
      const payload = obj.e.toString() + SECRET;
      const expectedSig = cyrb53(payload).toString(16);
      
      if (obj.s !== expectedSig) return false;
      if (Date.now() > obj.e) return false; // Expired
      
      return true;
    } catch(e) {
      return false;
    }
  };

  const storedToken = localStorage.getItem("atlas_unlocked_token");
  if (validateToken(storedToken)) {
    unlockGatedContent();
    return;
  }

  const storedLS = localStorage.getItem("atlas_ls_license");
  if (storedLS) {
    try {
      const record = JSON.parse(storedLS);
      if (record && record.key) {
        if (!record.expiresAt || Date.now() < record.expiresAt) {
          unlockGatedContent();
          return;
        } else {
          localStorage.removeItem("atlas_ls_license");
        }
      }
    } catch(e) {}
  }

  const handleUnlock = async () => {
    if (!passInput) return;
    const pass = passInput.value.trim();
    if (!pass) {
      if (authError) {
        authError.style.display = "block";
        authError.textContent = "Please enter your license key or supporter token.";
      }
      return;
    }

    if (pass.startsWith("Atlas-")) {
      if (validateToken(pass)) {
        localStorage.setItem("atlas_unlocked_token", pass);
        unlockGatedContent();
      } else if (authError) {
        authError.style.display = "block";
        authError.textContent = "Invalid or expired supporter token";
      }
      return;
    }

    // Lemon Squeezy license key validation
    const origText = unlockBtn ? unlockBtn.textContent : "Unlock";
    if (unlockBtn) {
      unlockBtn.textContent = "Verifying...";
      unlockBtn.disabled = true;
    }
    if (authError) authError.style.display = "none";

    try {
      const valData = new FormData();
      valData.append("license_key", pass);
      const valRes = await fetch("https://api.lemonsqueezy.com/v1/licenses/validate", {
        method: "POST",
        headers: { "Accept": "application/json" },
        body: valData
      });
      const valJson = await valRes.json();
      if (valJson.valid === true) {
        const exp = valJson.license_key && valJson.license_key.expires_at
          ? new Date(valJson.license_key.expires_at).getTime()
          : null;
        localStorage.setItem("atlas_ls_license", JSON.stringify({
          key: pass,
          instanceId: valJson.instance && valJson.instance.id,
          expiresAt: exp,
          productName: valJson.meta && valJson.meta.product_name,
          verifiedAt: Date.now()
        }));
        unlockGatedContent();
      } else if (authError) {
        authError.style.display = "block";
        authError.textContent = valJson.error || "Invalid or expired license key.";
      }
    } catch(err) {
      if (authError) {
        authError.style.display = "block";
        authError.textContent = "Unable to reach license verification server. Please check your connection.";
      }
    } finally {
      if (unlockBtn) {
        unlockBtn.textContent = origText;
        unlockBtn.disabled = false;
      }
    }
  };

  // Expose safe global fallback so inline onclick="checkArticlePasscode()" in drawer-injected HTML never throws ReferenceError
  if (typeof window.checkArticlePasscode !== "function") {
    window.checkArticlePasscode = handleUnlock;
  }

  // Ensure listeners are not duplicated if called multiple times on the same element
  if (unlockBtn && !unlockBtn.hasAttribute("data-listener-attached")) {
    unlockBtn.removeAttribute("onclick");
    unlockBtn.setAttribute("data-listener-attached", "true");
    unlockBtn.addEventListener("click", handleUnlock);

    if (passInput) {
      passInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") handleUnlock();
      });
    }
  }
}

/* ============================================================
   4. Audio Podcast / Voice Narration Player Engine
   ============================================================ */

function initAudioPlayer() {
  const card = document.querySelector(".audio-player-card");
  if (!card) return;

  const audio = card.querySelector("audio");
  const playBtn = card.querySelector(".btn-audio-play");
  const progressBar = card.querySelector(".audio-progress-bar");
  const progressContainer = card.querySelector(".audio-progress-container");
  const timeText = card.querySelector(".audio-time");
  const speedBtn = card.querySelector(".btn-audio-speed");

  if (!audio || !playBtn) return;

  const speeds = [1, 1.25, 1.5, 2];
  let currentSpeedIdx = 0;

  playBtn.addEventListener("click", () => {
    if (audio.paused) {
      audio.play().catch(err => console.log("Audio playback error:", err));
      playBtn.textContent = "❚❚";
      playBtn.classList.add("playing");
    } else {
      audio.pause();
      playBtn.textContent = "▶";
      playBtn.classList.remove("playing");
    }
  });

  if (speedBtn) {
    speedBtn.addEventListener("click", () => {
      currentSpeedIdx = (currentSpeedIdx + 1) % speeds.length;
      const speed = speeds[currentSpeedIdx];
      audio.playbackRate = speed;
      speedBtn.textContent = `${speed}x`;
    });
  }

  audio.addEventListener("timeupdate", () => {
    if (!audio.duration) return;
    const pct = (audio.currentTime / audio.duration) * 100;
    if (progressBar) progressBar.style.width = `${pct}%`;

    const curM = Math.floor(audio.currentTime / 60);
    const curS = Math.floor(audio.currentTime % 60).toString().padStart(2, '0');
    const durM = Math.floor(audio.duration / 60);
    const durS = Math.floor(audio.duration % 60).toString().padStart(2, '0');
    if (timeText) timeText.textContent = `${curM}:${curS} / ${durM}:${durS}`;
  });

  if (progressContainer) {
    progressContainer.addEventListener("click", (e) => {
      const rect = progressContainer.getBoundingClientRect();
      const pct = (e.clientX - rect.left) / rect.width;
      if (audio.duration) {
        audio.currentTime = pct * audio.duration;
      }
    });
  }
}

/* ============================================================
   5. Visual Theme Switcher (Scorebook Light / Riven Slate Dark)
   ============================================================ */

function initThemeSwitcher() {
  const btn = document.getElementById("theme-toggle-btn");
  if (!btn) return;

  const themes = ["light", "dark"];
  const icons = {
    light: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"/></svg>',
    dark: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.2M12 19.8V22M4.93 4.93l1.56 1.56M17.51 17.51l1.56 1.56M2 12h2.2M19.8 12H22M4.93 19.07l1.56-1.56M17.51 6.49l1.56-1.56"/></svg>'
  };

  let currentTheme = localStorage.getItem("atlas_theme") || localStorage.getItem("atlas-theme") || "light";
  if (currentTheme !== "dark") currentTheme = "light";

  const applyThemeMeta = (theme) => {
    document.documentElement.setAttribute("data-theme", theme);
    const cs = document.querySelector('meta[name="color-scheme"]');
    if (cs) cs.content = theme === "dark" ? "dark" : "light";
    const tc = document.querySelector('meta[name="theme-color"]');
    if (tc) tc.content = theme === "dark" ? "#141311" : "#F5F1E8";
  };

  const syncThemeBtn = () => {
    btn.innerHTML = icons[currentTheme] || icons.light;
    const isDark = currentTheme === "dark";
    btn.setAttribute("aria-pressed", isDark ? "true" : "false");
    btn.setAttribute("title", isDark ? "Switch to light mode" : "Switch to dark mode");
  };

  applyThemeMeta(currentTheme);
  syncThemeBtn();

  btn.addEventListener("click", () => {
    const idx = (themes.indexOf(currentTheme) + 1) % themes.length;
    currentTheme = themes[idx];
    applyThemeMeta(currentTheme);
    localStorage.setItem("atlas_theme", currentTheme);
    syncThemeBtn();
  });
}



/* ============================================================
   7. Node Context Drawer
   Opens a slide-in panel for stub content types (topics, themes,
   library items) so users don't have to full-navigate to a
   near-empty page. Articles and projects navigate normally.
   ============================================================ */

function initNodeDrawer() {
  // Inject drawer HTML into the page (once)
  if (document.getElementById("node-drawer")) return;

  const drawer = document.createElement("div");
  drawer.id = "node-drawer";
  drawer.setAttribute("aria-hidden", "true");
  drawer.innerHTML = `
    <div id="node-drawer-backdrop"></div>
    <div id="node-drawer-panel">
      <div id="node-drawer-header">
        <div>
          <span id="node-drawer-badge"></span>
          <h2 id="node-drawer-title"></h2>
        </div>
        <button id="node-drawer-close" aria-label="Close panel">&times;</button>
      </div>
      <div id="node-drawer-summary"></div>
      <div id="node-drawer-scrollable" style="flex: 1; overflow-y: auto;">
        <div id="node-drawer-body"></div>
        <div id="node-drawer-related"></div>
        <a id="node-drawer-full-link" href="#">View full page &rarr;</a>
      </div>
    </div>
  `;
  document.body.appendChild(drawer);

  document.getElementById("node-drawer-backdrop").addEventListener("click", closeNodeDrawer);
  document.getElementById("node-drawer-close").addEventListener("click", closeNodeDrawer);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeNodeDrawer();
  });
}

function closeNodeDrawer() {
  const drawer = document.getElementById("node-drawer");
  if (drawer) {
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
}

async function openNodeDrawer(node) {
  const drawer = document.getElementById("node-drawer");
  if (!drawer) return;

  // Populate basic info immediately so the drawer opens fast
  document.getElementById("node-drawer-badge").textContent = node.type.charAt(0).toUpperCase() + node.type.slice(1);
  document.getElementById("node-drawer-badge").className = `drawer-badge drawer-badge--${node.type}`;
  document.getElementById("node-drawer-title").textContent = node.label || node.id;
  document.getElementById("node-drawer-summary").textContent = node.summary || "";
  document.getElementById("node-drawer-body").innerHTML = `<div class="drawer-loading">Loading content…</div>`;
  document.getElementById("node-drawer-related").innerHTML = "";

  const fullLink = document.getElementById("node-drawer-full-link");
  if (fullLink) {
    if (node.url) {
      fullLink.href = node.url;
      fullLink.style.display = "inline-flex";
    } else {
      fullLink.removeAttribute("href");
      fullLink.style.display = "none";
    }
  }

  drawer.classList.add("open");
  drawer.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";

  if (node.id === 'hub-resume') {
      document.getElementById("node-drawer-body").innerHTML = `
          <div class="drawer-content-body">
              <h3 style="color: var(--cyan); margin-bottom: 0.5rem; font-size: 1.5rem;">Jonathan Thoms</h3>
              <p style="margin-bottom: 1.5rem; font-size: 1.1rem; line-height: 1.6;">Experienced software engineer specializing in scalable architectures, AI integrations, and full-stack development.</p>
              
              <h4 style="margin-top: 1.5rem; color: #fff; margin-bottom: 0.5rem;">Key Skills</h4>
              <ul style="padding-left: 1.2rem; margin-bottom: 1.5rem; color: var(--text-muted); line-height: 1.8;">
                  <li>JavaScript / TypeScript (React, Node, D3)</li>
                  <li>Python (AI, Data Pipelines)</li>
                  <li>System Architecture & Cloud Infrastructure</li>
              </ul>
              
              <h4 style="margin-top: 1.5rem; color: #fff; margin-bottom: 0.5rem;">Recent Focus</h4>
              <p style="color: var(--text-muted); line-height: 1.6;">Currently building out Project Atlas: a graph-based digital garden interconnecting thoughts, projects, and learning.</p>
          </div>
      `;
      return;
  }

  const socialOverviews = {
      'social-twitter': { color: '#1DA1F2', title: 'X / Twitter', desc: 'Personal thoughts, AuDHD reflections, home lab experiments & maker projects.' },
      'social-twitch': { color: '#9146FF', title: 'Twitch', desc: 'Live coding, gaming, and hanging out. Come say hi in chat!' },
      'social-youtube': { color: '#FF0000', title: 'YouTube', desc: 'Video essays, project highlights, and long-form content.' },
      'social-linkedin': { color: '#0A66C2', title: 'LinkedIn', desc: 'Professional history, networking, and career updates.' },
      'social-discord': { color: '#5865F2', title: 'Discord', desc: 'Community server for the Project Atlas ecosystem. Join the discussion.' }
  };

  if (socialOverviews[node.id]) {
      const so = socialOverviews[node.id];
      document.getElementById("node-drawer-body").innerHTML = `
          <div class="drawer-content-body">
              <h3 style="color: ${so.color}; margin-bottom: 0.5rem; font-size: 1.5rem;">${so.title}</h3>
              <p style="margin-bottom: 1.5rem; font-size: 1.1rem; line-height: 1.6;">${so.desc}</p>
              <a href="${node.url}" target="_blank" rel="noopener" class="btn" style="display:inline-block; margin-top:1rem; text-decoration:none; color:#fff; background:${so.color}; padding:0.5rem 1rem; border-radius:4px; font-weight:bold;">Visit ${so.title} ↗</a>
          </div>
      `;
      return;
  }

  const projectOverviews = {
      'proj-active': { title: 'Active Projects', desc: 'Projects currently in active development.', url: '/projects/#active' },
      'proj-drawing': { title: 'Drawing Board', desc: 'Concepts and ideas in the early stages of planning.', url: '/projects/#drawing-board' },
      'proj-completed': { title: 'Case Studies', desc: 'Completed projects and post-mortems of past work.', url: '/projects/#case-studies' }
  };

  if (projectOverviews[node.id]) {
      const po = projectOverviews[node.id];
      document.getElementById("node-drawer-body").innerHTML = `
          <div class="drawer-content-body">
              <h3 style="color: var(--accent-blue); margin-bottom: 0.5rem; font-size: 1.5rem;">${po.title}</h3>
              <p style="margin-bottom: 1.5rem; font-size: 1.1rem; line-height: 1.6;">${po.desc}</p>
              <a href="${po.url}" class="btn" style="display:inline-block; margin-top:1rem; text-decoration:none; color:#fff; background:var(--accent-blue); padding:0.5rem 1rem; border-radius:4px; font-weight:bold;">View ${po.title} ↗</a>
          </div>
      `;
      return;
  }

  const libraryOverviews = {
      'lib-books': { title: 'Books', desc: 'A collection of books I have read or am currently reading.', url: '/library/#books' },
      'lib-hardware': { title: 'Hardware', desc: 'Physical tools, tech, and equipment I use.', url: '/library/#hardware' },
      'lib-software': { title: 'Software', desc: 'Apps, programs, and digital utilities.', url: '/library/#software' },
      'lib-tools': { title: 'Tools', desc: 'Digital and physical tools for making things.', url: '/library/#tools' },
      'lib-games': { title: 'Games', desc: 'Video games, board games, and tabletop RPGs.', url: '/library/#games' },
      'lib-creators': { title: 'Creators', desc: 'People, channels, and content creators who inspire me.', url: '/library/#creators' }
  };

  if (libraryOverviews[node.id]) {
      const lo = libraryOverviews[node.id];
      document.getElementById("node-drawer-body").innerHTML = `
          <div class="drawer-content-body">
              <h3 style="color: var(--accent-orange); margin-bottom: 0.5rem; font-size: 1.5rem;">${lo.title}</h3>
              <p style="margin-bottom: 1.5rem; font-size: 1.1rem; line-height: 1.6;">${lo.desc}</p>
              <a href="${lo.url}" class="btn" style="display:inline-block; margin-top:1rem; text-decoration:none; color:#fff; background:var(--accent-orange); padding:0.5rem 1rem; border-radius:4px; font-weight:bold;">View ${lo.title} ↗</a>
          </div>
      `;
      return;
  }

  const newHubOverviews = {
      'hub-core-values': { title: 'Core Values', desc: 'My philosophy, politics, and personal beliefs.', url: null, color: 'var(--accent-purple)' },
      'hub-passions': { title: 'Passions', desc: 'Interests, hobbies, and things that set my soul on fire.', url: null, color: 'var(--accent-green)' },
      'hub-life-experiences': { title: 'Life Experiences', desc: 'Growth, history, and things that grind my gears.', url: null, color: 'var(--accent-cyan)' },
      'hub-workshop': { title: 'The Workshop', desc: 'Projects, tools, tech, and experiments.', url: null, color: 'var(--accent-blue)' },
      'hub-connections': { title: 'Social Media', desc: 'Where to find me online across various platforms.', url: null, color: 'var(--accent-red)' },
      'hub-global': { title: 'Thoms Foolery', desc: 'The Digital Garden of Jonathan Thoms. An evolving network of interconnected engineering essays, digital field guides, and interactive tools.', url: '/graph/', color: 'var(--accent-cyan)' },
      'hub-rabbit-hole': { title: 'The Rabbit Hole', desc: 'Deep dives, obsessions, and the topics I can\'t stop thinking about.', url: null, color: 'var(--accent-cyan)' },
      'hub-blueprints': { title: 'The Blueprint Room', desc: 'Systems, workflows, and the way I think about building things.', url: null, color: 'var(--accent-blue)' },
      'hub-archive': { title: 'Career File', desc: 'Work history, skills, and the professional journey so far.', url: '/resume/', color: 'var(--accent-purple)' },
      'hub-forge': { title: 'The Forge', desc: 'Projects I have built, am building, or have shipped into the world.', url: '/projects/', color: 'var(--accent-orange)' }
  };

  if (newHubOverviews[node.id]) {
      const ho = newHubOverviews[node.id];
      document.getElementById("node-drawer-body").innerHTML = `
          <div class="drawer-content-body">
              <h3 style="color: ${ho.color}; margin-bottom: 0.5rem; font-size: 1.5rem;">${ho.title}</h3>
              <p style="margin-bottom: 1.5rem; font-size: 1.1rem; line-height: 1.6;">${ho.desc}</p>
              ${ho.url ? `<a href="${ho.url}" class="btn" style="display:inline-block; margin-top:1rem; text-decoration:none; color:#fff; background:${ho.color}; padding:0.5rem 1rem; border-radius:4px; font-weight:bold;">View ${ho.title} ↗</a>` : ''}
          </div>
      `;
      return;
  }

  if (!node.url) {
    document.getElementById("node-drawer-body").innerHTML = `<div class="drawer-content-body"><p style="color: var(--text-muted); line-height: 1.6;">${node.summary ? escapeHtml(node.summary) : "Overview available in the knowledge graph."}</p></div>`;
    return;
  }

  // Fetch the page content and extract the meaningful body
  try {
    const res = await fetch(node.url);
    if (!res.ok) throw new Error("fetch failed");
    const html = await res.text();

    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");

    // Extract body content from common content wrappers
    const bodyEl = doc.querySelector(".article-body, .topic-body, .theme-body, .collection-body, .library-body, main article, .content-body");
    const extracted = bodyEl ? bodyEl.innerHTML : "";

    // Extract related/article cards
    const relatedEl = doc.querySelectorAll(".article-card, .project-card");
    let relatedHtml = "";
    if (relatedEl.length > 0) {
      relatedHtml = `<div class="drawer-related-label">Connected Content</div><div class="drawer-related-grid">`;
      const maxItems = 5;
      const cardsToRender = Array.from(relatedEl).slice(0, maxItems);
      cardsToRender.forEach(card => {
        relatedHtml += card.outerHTML;
      });
      relatedHtml += "</div>";
    }

    if (extracted) {
      document.getElementById("node-drawer-body").innerHTML = `<div class="drawer-content-body">${extracted}</div>`;
      // Re-initialize paywall and checkout overlay if the loaded article has them
      initMemberPaywallAuth(document.getElementById("node-drawer-body"));
      initLemonSqueezyOverlay();
    } else {
      document.getElementById("node-drawer-body").innerHTML = `<p class="drawer-empty">Content available on full page.</p>`;
    }

    if (relatedHtml) {
      document.getElementById("node-drawer-related").innerHTML = relatedHtml;
    }

  } catch (err) {
    document.getElementById("node-drawer-body").innerHTML = `<p class="drawer-empty">Unable to load preview.${node.url ? ` <a href="${node.url}">Visit page directly</a>.` : ''}</p>`;
  }
}

/* ============================================================
   Image Lightbox
   ============================================================ */
function initImageLightbox() {
  const images = document.querySelectorAll('.article-image');
  if (images.length === 0) return;

  const lightbox = document.createElement('div');
  lightbox.className = 'article-lightbox';
  const imgElement = document.createElement('img');
  lightbox.appendChild(imgElement);
  
  const closeBtn = document.createElement('button');
  closeBtn.className = 'lightbox-close';
  closeBtn.innerHTML = '&times;';
  lightbox.appendChild(closeBtn);
  
  document.body.appendChild(lightbox);

  const closeLightbox = () => {
    lightbox.classList.remove('active');
  };

  lightbox.addEventListener('click', (e) => {
    if (e.target !== imgElement) {
      closeLightbox();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox.classList.contains('active')) {
      closeLightbox();
    }
  });

  images.forEach(img => {
    img.style.cursor = 'pointer';
    img.addEventListener('click', () => {
      imgElement.src = img.src;
      lightbox.classList.add('active');
    });
  });
}

/* ============================================================
   8. Lemon Squeezy Checkout Overlay Support (Lazy-Loaded)
   ============================================================ */

function initLemonSqueezyOverlay() {
  if (!document.querySelector('.lemonsqueezy-button, a[href*="lemonsqueezy.com"]')) {
    return;
  }

  const setupLemonSqueezy = () => {
    if (typeof window.createLemonSqueezy === "function") {
      window.createLemonSqueezy();
    }
    if (window.LemonSqueezy && typeof window.LemonSqueezy.Setup === "function") {
      try {
        window.LemonSqueezy.Setup({
          eventHandler: (event) => {
            if (event && event.event === "Checkout.Success") {
              console.log("Lemon Squeezy checkout succeeded:", event.data);
            }
          }
        });
      } catch (e) {
        console.warn("LemonSqueezy Setup warning:", e);
      }
    }
  };

  if (typeof window.createLemonSqueezy === "function") {
    setupLemonSqueezy();
    return;
  }

  const existingScript = document.querySelector('script[src*="assets.lemonsqueezy.com/lemon.js"]');
  if (existingScript) {
    existingScript.addEventListener("load", setupLemonSqueezy, { once: true });
    window.addEventListener("load", setupLemonSqueezy, { once: true });
    return;
  }

  const script = document.createElement("script");
  script.id = "lemonsqueezy-checkout-js";
  script.src = "https://assets.lemonsqueezy.com/lemon.js";
  script.defer = true;
  script.onload = setupLemonSqueezy;
  document.head.appendChild(script);
}

/* ============================================================
   9. Schedule-Aware Live Navigation Indicator
   ============================================================ */

function initLiveNavIndicator() {
  const link = document.getElementById("nav-live-link");
  if (!link) return;

  const FALLBACK_SCHEDULE = [
    {
      title: "Morning Review",
      recurrence: "WEEKDAY",
      startTimeNL: "09:30",
      durationMin: 120,
      cancelledDates: []
    }
  ];

  function getNLNowParts(now) {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/St_Johns",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    }).formatToParts(now);
    const map = {};
    for (const p of parts) map[p.type] = p.value;
    const hour = parseInt(map.hour, 10) % 24;
    const minute = parseInt(map.minute, 10);
    const weekdayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return {
      dateStr: `${map.year}-${map.month}-${map.day}`,
      dow: weekdayMap[map.weekday] ?? -1,
      mins: hour * 60 + minute
    };
  }

  function applyStatus(streams) {
    const nl = getNLNowParts(new Date());
    const active = (streams || FALLBACK_SCHEDULE).find((s) => {
      if (!s || !s.startTimeNL) return false;
      if (Array.isArray(s.cancelledDates) && s.cancelledDates.includes(nl.dateStr)) return false;
      const matchesDay =
        (s.recurrence === "WEEKDAY" && nl.dow >= 1 && nl.dow <= 5) ||
        (s.recurrence === "ONCE" && s.dateNL === nl.dateStr);
      if (!matchesDay) return false;
      const [hh, mm] = s.startTimeNL.split(":").map(Number);
      const startMins = hh * 60 + mm;
      const endMins = startMins + (s.durationMin || 120);
      return nl.mins >= startMins && nl.mins <= endMins;
    });

    if (active) {
      link.classList.add("is-live");
      link.setAttribute("title", `On Air Now: ${active.title || "Morning Review"}`);
      link.setAttribute("aria-label", `Live — On Air Now: ${active.title || "Morning Review"}`);
    } else {
      link.classList.remove("is-live");
      link.setAttribute("title", "Live Broadcast Hub — Weekdays 9:30–11:30 AM NL");
    }
  }

  applyStatus(FALLBACK_SCHEDULE);

  try {
    const cached = sessionStorage.getItem("atlas_live_schedule_v1");
    if (cached) {
      const parsed = JSON.parse(cached);
      if (parsed && Date.now() - parsed.ts < 15 * 60 * 1000 && Array.isArray(parsed.streams)) {
        applyStatus(parsed.streams);
        return;
      }
    }
  } catch (_) {}

  fetch("/data/stream-schedule.json")
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      const list = Array.isArray(data) ? data : (data && Array.isArray(data.streams) ? data.streams : null);
      if (!list) return;
      applyStatus(list);
      try {
        sessionStorage.setItem("atlas_live_schedule_v1", JSON.stringify({ ts: Date.now(), streams: list }));
      } catch (_) {}
    })
    .catch(() => {});
}

// =========================================================================
// Active Header Navigation Highlighting
// =========================================================================
function initActiveNavLink() {
  const navLinks = document.querySelectorAll('header nav a[href]');
  if (!navLinks.length) return;
  const path = window.location.pathname.replace(/\/+$/, '') || '/';

  navLinks.forEach((link) => {
    const href = (link.getAttribute('href') || '').replace(/\/+$/, '') || '/';
    if (href === '/') return;
    const isMatch = path === href || path.startsWith(href + '/');
    if (isMatch) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initActiveNavLink);
} else {
  initActiveNavLink();
}



