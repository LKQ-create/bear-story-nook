const AUTHOR = {
  name: '董妍',
  role: '独立设计与前端实现',
  bio: '关注用户需求，积极寻找并不断迭代解决方法。创建小熊故事网站的初衷与我之前遇到的网友有关，目的是让每一个在夜晚感到孤单的孩子有一个温暖的陪伴。',
  email: '2150716214@qq.com',
  github: 'https://github.com/LKQ-create'
};

function authorLinksHTML() {
  return `
    <a href="mailto:${AUTHOR.email}">邮箱</a>
    <a href="${AUTHOR.github}" target="_blank" rel="noopener noreferrer">GitHub</a>
  `;
}

function applyAuthorInfo() {
  document.querySelectorAll('[data-author="name"]').forEach(el => { el.textContent = AUTHOR.name; });
  document.querySelectorAll('[data-author="role"]').forEach(el => { el.textContent = AUTHOR.role; });
  document.querySelectorAll('[data-author="bio"]').forEach(el => { el.textContent = AUTHOR.bio; });
  document.querySelectorAll('[data-author="links"]').forEach(el => { el.innerHTML = authorLinksHTML(); });
  const meta = document.querySelector('meta[name="author"]');
  if (meta) meta.setAttribute('content', AUTHOR.name);
}
