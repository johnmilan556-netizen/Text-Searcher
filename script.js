const articles = [
  {
    title: "Design Systems That Stay Useful",
    category: "Design",
    summary: "A practical look at keeping shared components clear, searchable, and trusted by product teams.",
    body: "Design systems work best when teams can find the right pattern quickly. Searchable guidance, concise examples, and visible ownership help designers and engineers reuse ideas instead of rebuilding the same interface in slightly different ways."
  },
  {
    title: "Remote Work Needs Better Rituals",
    category: "Work",
    summary: "Distributed teams thrive when communication habits are intentional instead of endlessly reactive.",
    body: "Remote work is strongest when teams protect focus time, document decisions, and make meetings earn their place. Clear rituals reduce context loss and give people confidence that important details will not disappear in chat threads."
  },
  {
    title: "Climate Data for City Planning",
    category: "Research",
    summary: "Cities are using local data to plan cooler streets, stronger infrastructure, and healthier neighborhoods.",
    body: "Climate planning depends on useful evidence. Heat maps, flood projections, and air quality measurements help city teams choose where to plant trees, update drainage, and prioritize investments for communities facing the highest risk."
  },
  {
    title: "Why Search Interfaces Feel Fast",
    category: "Technology",
    summary: "Speed is more than milliseconds: useful ranking, highlighted matches, and clear empty states all matter.",
    body: "A search interface feels fast when it responds immediately and explains what changed. Highlighted keywords make scanning easier, result counts set expectations, and empty states guide the next query without interrupting the user."
  },
  {
    title: "Building Healthy Reading Habits",
    category: "Culture",
    summary: "Small, repeatable routines can make long-form reading feel natural again.",
    body: "Reading habits improve when the environment is ready before motivation is needed. A short daily window, a visible book list, and a quiet place to pause can make reading feel less like a task and more like a durable practice."
  },
  {
    title: "Product Notes From Customer Interviews",
    category: "Product",
    summary: "Teams learn faster when interview notes are tagged, shared, and connected to product decisions.",
    body: "Customer interviews become more valuable when insights are searchable. Tagging repeated themes, highlighting exact phrases, and linking notes to roadmap questions helps teams separate strong signals from interesting anecdotes."
  }
];

const searchInput = document.querySelector("#searchInput");
const searchForm = document.querySelector(".search-form");
const clearSearch = document.querySelector("#clearSearch");
const results = document.querySelector("#results");
const resultCount = document.querySelector("#resultCount");
const matchCount = document.querySelector("#matchCount");
const emptyState = document.querySelector("#emptyState");

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function escapeHtml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function getTerms(query) {
  const trimmed = query.trim();

  if (!trimmed) {
    return [];
  }

  return [...new Set([trimmed, ...trimmed.split(/\s+/)].filter((term) => term.length > 1))]
    .sort((a, b) => b.length - a.length);
}

function createMatcher(terms) {
  if (!terms.length) {
    return null;
  }

  return new RegExp(`(${terms.map(escapeRegExp).join("|")})`, "gi");
}

function countMatches(value, matcher) {
  if (!matcher) {
    return 0;
  }

  return value.match(matcher)?.length ?? 0;
}

function highlight(value, matcher) {
  if (!matcher) {
    return escapeHtml(value);
  }

  matcher.lastIndex = 0;
  return value
    .split(matcher)
    .map((part) => {
      matcher.lastIndex = 0;
      return matcher.test(part) ? `<mark>${escapeHtml(part)}</mark>` : escapeHtml(part);
    })
    .join("");
}

function getArticleMatchCount(article, matcher) {
  return ["title", "category", "summary", "body"].reduce((total, key) => {
    matcher.lastIndex = 0;
    return total + countMatches(article[key], matcher);
  }, 0);
}

function articleContainsAllTerms(article, terms) {
  const searchableText = `${article.title} ${article.category} ${article.summary} ${article.body}`.toLowerCase();
  const [fullQuery, ...keywords] = terms;
  return searchableText.includes(fullQuery.toLowerCase()) || keywords.every((term) => searchableText.includes(term.toLowerCase()));
}

function renderArticles(query = "") {
  const terms = getTerms(query);
  const matcher = createMatcher(terms);
  const visibleArticles = terms.length
    ? articles.filter((article) => articleContainsAllTerms(article, terms))
    : articles;

  const totalMatches = visibleArticles.reduce((total, article) => total + getArticleMatchCount(article, matcher), 0);

  results.replaceChildren();

  if (!visibleArticles.length) {
    results.append(emptyState.content.cloneNode(true));
  } else {
    visibleArticles.forEach((article) => {
      const card = document.createElement("article");
      card.className = "article-card";
      card.innerHTML = `
        <div class="card-topline">
          <span class="tag">${highlight(article.category, matcher)}</span>
        </div>
        <h3>${highlight(article.title, matcher)}</h3>
        <p class="summary">${highlight(article.summary, matcher)}</p>
        <p>${highlight(article.body, matcher)}</p>
      `;
      results.append(card);
    });
  }

  resultCount.textContent = `${visibleArticles.length} ${visibleArticles.length === 1 ? "article" : "articles"} found`;
  matchCount.textContent = terms.length ? `${totalMatches} highlighted ${totalMatches === 1 ? "match" : "matches"}` : "Search to highlight matches";
  clearSearch.hidden = query.length === 0;
}

searchInput.addEventListener("input", (event) => {
  renderArticles(event.target.value);
});

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
});

clearSearch.addEventListener("click", () => {
  searchInput.value = "";
  searchInput.focus();
  renderArticles();
});

renderArticles();
