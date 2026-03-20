/* ============================================================
   SUPABASE AUTH & SEARCH
   ============================================================ */
const SUPABASE_URL  = 'https://piouqwiziugzoetnwcja.supabase.co';
const SUPABASE_KEY  = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBpb3Vxd2l6aXVnem9ldG53Y2phIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM5Njk1ODgsImV4cCI6MjA4OTU0NTU4OH0.RMru900FtISrnvsB5S0tygEi1OawLBe0igP4cYUf0S8';

const { createClient } = supabase;
const sb = createClient(SUPABASE_URL, SUPABASE_KEY);

/* ── DOM 요소 ── */
const modalAuth    = document.getElementById('modal-auth');
const modalSearch  = document.getElementById('modal-search');
const btnLogin     = document.getElementById('btn-login');
const btnSearch    = document.getElementById('btn-search');
const modalClose   = document.getElementById('modal-close');
const searchClose  = document.getElementById('search-close');
const formLogin    = document.getElementById('form-login');
const formRegister = document.getElementById('form-register');
const loginError   = document.getElementById('login-error');
const regError     = document.getElementById('reg-error');
const regSuccess   = document.getElementById('reg-success');
const searchInput  = document.getElementById('search-input');
const searchSubmit = document.getElementById('search-submit');
const searchResults = document.getElementById('search-results');
const modalTabs    = document.querySelectorAll('.modal-tab');

/* ── 모달 열기/닫기 ── */
function openModal(el)  { el.removeAttribute('hidden'); document.body.style.overflow = 'hidden'; }
function closeModal(el) { el.setAttribute('hidden', ''); document.body.style.overflow = ''; }

btnLogin.addEventListener('click', function (e) {
  e.preventDefault();
  sb.auth.getSession().then(function ({ data }) {
    if (data.session) {
      // 로그인 상태 → 로그아웃
      sb.auth.signOut().then(updateHeader);
    } else {
      openModal(modalAuth);
    }
  });
});

btnSearch.addEventListener('click', function (e) {
  e.preventDefault();
  openModal(modalSearch);
  searchInput.focus();
});

modalClose.addEventListener('click', function () { closeModal(modalAuth); });
searchClose.addEventListener('click', function () { closeModal(modalSearch); });

// 오버레이 클릭 시 닫기
[modalAuth, modalSearch].forEach(function (m) {
  m.addEventListener('click', function (e) {
    if (e.target === m) closeModal(m);
  });
});

// ESC 키
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') {
    closeModal(modalAuth);
    closeModal(modalSearch);
  }
});

/* ── 탭 전환 ── */
modalTabs.forEach(function (tab) {
  tab.addEventListener('click', function () {
    modalTabs.forEach(function (t) { t.classList.remove('active'); });
    tab.classList.add('active');
    const target = tab.dataset.tab;
    if (target === 'login') {
      formLogin.removeAttribute('hidden');
      formRegister.setAttribute('hidden', '');
    } else {
      formLogin.setAttribute('hidden', '');
      formRegister.removeAttribute('hidden');
    }
  });
});

/* ── 로그인 ── */
formLogin.addEventListener('submit', async function (e) {
  e.preventDefault();
  loginError.textContent = '';
  const email    = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;
  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) {
    loginError.textContent = '이메일 또는 비밀번호를 확인해주세요.';
  } else {
    closeModal(modalAuth);
    updateHeader();
  }
});

/* ── 회원가입 ── */
formRegister.addEventListener('submit', async function (e) {
  e.preventDefault();
  regError.textContent = '';
  regSuccess.textContent = '';
  const email    = document.getElementById('reg-email').value;
  const password = document.getElementById('reg-password').value;
  const { error } = await sb.auth.signUp({ email, password });
  if (error) {
    regError.textContent = error.message;
  } else {
    regSuccess.textContent = '가입 확인 이메일을 발송했습니다. 이메일을 확인해주세요.';
  }
});

/* ── 헤더 상태 업데이트 ── */
async function updateHeader() {
  const { data } = await sb.auth.getSession();
  if (data.session) {
    const email = data.session.user.email;
    const short = email.split('@')[0];
    btnLogin.textContent = short + ' (로그아웃)';
    btnLogin.title = '클릭하면 로그아웃됩니다';
  } else {
    btnLogin.textContent = 'login';
    btnLogin.title = '';
  }
}

/* ── 검색 ── */
async function doSearch() {
  const keyword = searchInput.value.trim();
  if (!keyword) return;
  searchResults.innerHTML = '<li class="search-loading">검색 중...</li>';

  const { data, error } = await sb
    .from('products')
    .select('name, price, category')
    .ilike('name', '%' + keyword + '%')
    .limit(10);

  if (error || !data) {
    searchResults.innerHTML = '<li class="search-empty">검색 결과가 없습니다.</li>';
    return;
  }

  if (data.length === 0) {
    searchResults.innerHTML = '<li class="search-empty">검색 결과가 없습니다.</li>';
    return;
  }

  searchResults.innerHTML = data.map(function (item) {
    return '<li class="search-result-item">' +
      '<span class="result-name">' + item.name + '</span>' +
      '<span class="result-price">₩ ' + Number(item.price).toLocaleString() + '</span>' +
      '</li>';
  }).join('');
}

searchSubmit.addEventListener('click', doSearch);
searchInput.addEventListener('keydown', function (e) {
  if (e.key === 'Enter') doSearch();
});

/* ── 초기 상태 확인 ── */
updateHeader();

sb.auth.onAuthStateChange(function () {
  updateHeader();
});
