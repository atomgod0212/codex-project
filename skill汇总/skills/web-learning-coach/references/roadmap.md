# Web Learning Roadmap

Use this roadmap to choose daily tasks for an absolute beginner learning with AI assistance. The goal is employable junior frontend ability, not passive tutorial completion.

## Phase 0: Setup

Target outcome: the learner can create and open a local HTML file and understands where code runs.

Daily tasks:

1. Install Chrome, VS Code, Node.js LTS, and Git. Verify `node -v`, `npm -v`, and `git --version`.
2. Create `index.html`, write a heading and paragraph, and open it in Chrome.
3. Learn VS Code basics: folders, files, terminal, formatting, and browser refresh.

## Phase 1: HTML And CSS

Target outcome: the learner can build static, responsive pages.

Core topics:

- HTML document structure
- Common tags: headings, paragraphs, links, images, lists, buttons
- Forms: input, label, select, textarea
- Semantic tags: header, nav, main, section, article, footer
- CSS selectors
- Box model
- Color, font, spacing, border
- Flexbox
- CSS Grid basics
- Responsive layout

Suggested daily sequence:

1. Personal profile page.
2. Link, image, and list practice.
3. Login form structure.
4. Login page styling.
5. Box model exercise with product cards.
6. Flex navigation bar.
7. Product list layout.
8. Responsive homepage.
9. Review and refactor HTML/CSS naming.

Quality checks:

- HTML structure is semantic enough to explain.
- CSS avoids unnecessary duplication.
- Layout works at desktop and mobile widths.
- Text does not overflow buttons or cards.

## Phase 2: JavaScript Basics

Target outcome: the learner can make pages interactive and manipulate data.

Core topics:

- `let` and `const`
- strings, numbers, booleans
- arrays and objects
- functions
- `if` statements
- `for` loops
- DOM selection
- event listeners
- form values
- rendering lists
- `localStorage`

Suggested daily sequence:

1. Counter button.
2. Color/theme switcher.
3. Form validation for a login page.
4. Render a product list from an array.
5. Search/filter a list.
6. Todo list add/delete/complete.
7. Save Todo data with `localStorage`.
8. Build a small expense tracker.
9. Review functions, arrays, and event flow.

Quality checks:

- The learner can explain what happens after a click.
- Data and DOM updates are clearly connected.
- Functions have focused purposes.
- Errors are checked in the browser console.

## Phase 3: Async And APIs

Target outcome: the learner can request data and handle loading, success, and failure states.

Core topics:

- JSON
- HTTP basics
- `fetch`
- Promise concept
- `async` and `await`
- `try/catch`
- loading state
- empty state
- error state

Suggested daily sequence:

1. Fetch and render a user list.
2. Weather query page.
3. Search page that calls an API.
4. Add loading and error UI.
5. Refactor repeated request logic.

Quality checks:

- The learner can distinguish server data from local data.
- Failed requests show a clear message.
- The page does not break while data is loading.

## Phase 4: Vue 3

Target outcome: the learner can build component-based frontend apps.

Core topics:

- Vite project creation
- Single-file components
- template syntax
- `ref` and `reactive`
- `v-if`, `v-for`, `v-model`
- event binding
- props
- emit
- computed
- watch
- lifecycle basics

Suggested daily sequence:

1. Create a Vue project.
2. Rebuild counter in Vue.
3. Rebuild Todo in Vue.
4. Split Todo into components.
5. Build a product list with props.
6. Use emit for child-to-parent events.
7. Build a small expense tracker in Vue.
8. Review component boundaries.

Quality checks:

- Components have clear responsibilities.
- Props flow down; events flow up.
- The learner can explain why a value is reactive.

## Phase 5: Real Project Basics

Target outcome: the learner can build a small admin-style application.

Core topics:

- Vue Router
- Pinia
- Axios
- Element Plus
- route guards
- login state
- CRUD screens
- search and pagination
- form validation

Portfolio project: product management system.

Required features:

- Login page
- Dashboard page
- Product list
- Search and category filter
- Add product
- Edit product
- Delete product with confirmation
- Pagination
- Basic 404 page
- Logout

Quality checks:

- Routes are organized.
- API calls are isolated from components when possible.
- Forms validate user input.
- The learner can explain login flow and data flow.

## Phase 6: Engineering And Portfolio

Target outcome: the learner can present, deploy, and discuss a project.

Core topics:

- TypeScript basics
- Git status/add/commit/log/branch
- README writing
- environment variables
- build and deployment
- simple code review
- interview explanation

Suggested tasks:

1. Add TypeScript types for product data.
2. Write a README with screenshots, features, stack, and run steps.
3. Push to GitHub or Gitee.
4. Deploy the project.
5. Prepare project interview answers.
6. Run a mock interview.

## AI Collaboration Rules

Use these prompts often:

- "先解释这个概念，再给我一个最小例子。"
- "我写完了，请 code review，不要直接重写。"
- "这个报错是什么意思？先解释原因，再给最小修复。"
- "请问我 5 个问题，检查我是否真的理解。"
- "把这个功能拆成小任务，但先不要写完整代码。"

Avoid these patterns:

- Asking AI to complete the whole project without understanding.
- Copying code that the learner cannot explain.
- Learning Vue, React, backend, and algorithms all at once.
- Watching tutorials for days without building anything.
