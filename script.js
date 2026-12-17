// Firebase SDK 模組匯入
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getFirestore, doc, setDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

// Firebase 設定
const firebaseConfig = {
  apiKey: "AIzaSyC1-PdiVSf86rt9BiCWJC5FyKtXQLqUbVs",
  authDomain: "to-do-4fab9.firebaseapp.com",
  projectId: "to-do-4fab9",
  storageBucket: "to-do-4fab9.firebasestorage.app",
  messagingSenderId: "546507802862",
  appId: "1:546507802862:web:d86e905dd9b24052a34bff",
  measurementId: "G-KRJE3K4Q3Q"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

let currentUser = null;
let unsubscribeFirestore = null;
let docRef = null;

// DOM 元素
const loginBtn = document.getElementById('login-btn');
const logoutBtn = document.getElementById('logout-btn');
const userInfoSection = document.getElementById('user-info');
const userPhoto = document.getElementById('user-photo');
const userName = document.getElementById('user-name');

const sidebarLoginBtn = document.getElementById('sidebar-login-btn');
const sidebarLogoutBtn = document.getElementById('sidebar-logout-btn');
const sidebarUserInfo = document.getElementById('sidebar-user-info');
const sidebarUserPhoto = document.getElementById('sidebar-user-photo');
const sidebarUserName = document.getElementById('sidebar-user-name');

const viewTitle = document.getElementById('view-title');
const viewGuideText = document.getElementById('view-guide-text');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const todayBtn = document.getElementById('today-btn');
const navBtnsGroup = document.getElementById('nav-btns-group');

const viewPersonalBtn = document.getElementById('view-personal-btn');
const viewMonthBtn = document.getElementById('view-month-btn');
const viewMonthlyGoalsBtn = document.getElementById('view-monthly-goals-btn');
const viewWeekBtn = document.getElementById('view-week-btn');
const viewMatrixBtn = document.getElementById('view-matrix-btn');
const viewSubtaskBtn = document.getElementById('view-subtask-btn');
const viewOverdueBtn = document.getElementById('view-overdue-btn');
const viewCourseBtn = document.getElementById('view-course-btn');

const personalView = document.getElementById('personal-view');
const personalCalendarDays = document.getElementById('personal-calendar-days');
const personalColorLegendBar = document.getElementById('personal-color-legend-bar');
const personalShowLegendContainer = document.getElementById('personal-show-legend-container');
const personalBtnShowLegend = document.getElementById('personal-btn-show-legend');
const personalBtnToggleLegend = document.getElementById('personal-btn-toggle-legend');
const personalBtnAddLegend = document.getElementById('personal-btn-add-legend');
const personalLegendItems = document.getElementById('personal-legend-items');

const monthView = document.getElementById('month-view');
const monthSubviewCalendarBtn = document.getElementById('month-subview-calendar-btn');
const monthSubviewMatrixBtn = document.getElementById('month-subview-matrix-btn');
const monthSubviewOverdueBtn = document.getElementById('month-subview-overdue-btn');
const monthSubviewCalendarContainer = document.getElementById('month-subview-calendar-container');
const monthSubviewMatrixContainer = document.getElementById('month-subview-matrix-container');
const monthSubviewOverdueContainer = document.getElementById('month-subview-overdue-container');
let monthViewSubMode = 'calendar'; // 'calendar' | 'matrix' | 'overdue'

const monthlyGoalsView = document.getElementById('monthly-goals-view');
const monthlyGoalsContainer = document.getElementById('monthly-goals-container');
let activeGoalMonthId = null;

const weekView = document.getElementById('week-view');
const weekSwitchWeekBtn = document.getElementById('week-switch-week-btn');
const weekSwitchDayBtn = document.getElementById('week-switch-day-btn');
let weekViewSubMode = 'week'; // 'week' | 'day'
const matrixView = document.getElementById('matrix-view');
const overdueView = document.getElementById('overdue-view');
const overdueList = document.getElementById('overdue-list');

const colorLegendBar = document.getElementById('color-legend-bar');
const showLegendContainer = document.getElementById('show-legend-container');
const btnShowLegend = document.getElementById('btn-show-legend');
const btnToggleLegend = document.getElementById('btn-toggle-legend');
const btnAddLegend = document.getElementById('btn-add-legend');
const legendItems = document.getElementById('legend-items');

const legendModal = document.getElementById('legend-modal');
const closeLegendModalBtn = document.getElementById('close-legend-modal-btn');
const saveLegendBtn = document.getElementById('save-legend-btn');
const legendLabelInput = document.getElementById('legend-label-input');
let legendSelectedColorHex = '#2563eb';

const subtaskView = document.getElementById('subtask-view');
const subtaskSwitchMonthBtn = document.getElementById('subtask-switch-month-btn');
const subtaskSwitchWeekBtn = document.getElementById('subtask-switch-week-btn');
const subtaskSwitchDayBtn = document.getElementById('subtask-switch-day-btn');
const subtaskSubviewMonthContainer = document.getElementById('subtask-subview-month-container');
const subtaskSubviewTimelineContainer = document.getElementById('subtask-subview-timeline-container');
const subtaskWeekBodyScroll = document.getElementById('subtask-week-body-scroll');
const subtaskWeekHeaderRow = document.getElementById('subtask-week-header-row');
const subtaskTimeLabels = document.getElementById('subtask-time-labels');
const subtaskWeekColumns = document.getElementById('subtask-week-columns');
let subtaskViewSubMode = 'month'; // 'month' | 'week' | 'day'
const subtaskCalendarDays = document.getElementById('subtask-calendar-days');
const subtaskDateInput = document.getElementById('subtask-date-input');
const subtaskStartTime = document.getElementById('subtask-start-time');
const subtaskEndTime = document.getElementById('subtask-end-time');
const subtaskTaskInput = document.getElementById('subtask-task-input');
const subtaskDescInput = document.getElementById('subtask-desc-input');
const subtaskAddBtn = document.getElementById('subtask-add-btn');
const subtaskTimelineList = document.getElementById('subtask-timeline-list');

const subtaskEditModal = document.getElementById('subtask-edit-modal');
const closeSubtaskEditModalBtn = document.getElementById('close-subtask-edit-modal-btn');
const subtaskEditDate = document.getElementById('subtask-edit-date');
const subtaskEditStartTime = document.getElementById('subtask-edit-start-time');
const subtaskEditEndTime = document.getElementById('subtask-edit-end-time');
const subtaskEditTaskInput = document.getElementById('subtask-edit-task-input');
const subtaskEditDescInput = document.getElementById('subtask-edit-desc-input');
const subtaskEditSaveBtn = document.getElementById('subtask-edit-save-btn');
const subtaskEditCancelBtn = document.getElementById('subtask-edit-cancel-btn');
const subtaskEditDeleteBtn = document.getElementById('subtask-edit-delete-btn');

const courseView = document.getElementById('course-view');
const courseDaysGrid = document.getElementById('course-days-grid');
const coursePrevWeekBtn = document.getElementById('course-prev-week');
const courseNextWeekBtn = document.getElementById('course-next-week');
const courseWeekTitle = document.getElementById('course-week-title');
const courseTodayBtn = document.getElementById('course-today-btn');
const openAddCourseBtn = document.getElementById('open-add-course-btn');
const semesterTabsBar = document.getElementById('semester-tabs-bar');
const toggleLinkWeekBtn = document.getElementById('toggle-link-week-btn');
const openAddSemesterBtn = document.getElementById('open-add-semester-btn');
const editSemesterInfoBtn = document.getElementById('edit-semester-info-btn');

const courseModal = document.getElementById('course-modal');
const courseModalTitle = document.getElementById('course-modal-title');
const closeCourseModalBtn = document.getElementById('close-course-modal-btn');
const saveCourseBtn = document.getElementById('save-course-btn');
const deleteCourseBtn = document.getElementById('delete-course-btn');
const courseMasterList = document.getElementById('course-master-list');
const attendanceSection = document.getElementById('attendance-section');
const attSectionTitle = document.getElementById('att-section-title');
const masterCourseSection = document.getElementById('master-course-section');

const semesterModal = document.getElementById('semester-modal');
const semesterModalTitle = document.getElementById('semester-modal-title');
const closeSemesterModalBtn = document.getElementById('close-semester-modal-btn');
const saveSemesterBtn = document.getElementById('save-semester-btn');
const deleteSemesterBtn = document.getElementById('delete-semester-btn');

const guideModal = document.getElementById('guide-modal');
const guideModalTitle = document.getElementById('guide-modal-title');
const guideModalIcon = document.getElementById('guide-modal-icon');
const guideModalDesc = document.getElementById('guide-modal-desc');
const closeGuideModalBtn = document.getElementById('close-guide-modal-btn');

const calendarDays = document.getElementById('calendar-days');
const weekHeaderRow = document.getElementById('week-header-row');
const timeLabels = document.getElementById('time-labels');
const weekColumns = document.getElementById('week-columns');

const q1List = document.getElementById('q1-list');
const q2List = document.getElementById('q2-list');
const q3List = document.getElementById('q3-list');
const q4List = document.getElementById('q4-list');

const taskModal = document.getElementById('task-modal');
const modalDateTitle = document.getElementById('modal-date-title');
const closeModalBtn = document.getElementById('close-modal-btn');
const modalTaskStartDate = document.getElementById('modal-task-start-date');
const modalTaskEndDate = document.getElementById('modal-task-end-date');
const startTimeInput = document.getElementById('start-time');
const endTimeInput = document.getElementById('end-time');
const importantCheckbox = document.getElementById('important-checkbox');
const taskInput = document.getElementById('task-input');
const taskDescInput = document.getElementById('task-desc-input');
const addBtn = document.getElementById('add-btn');
const modalTaskList = document.getElementById('modal-task-list');
const taskLocationInput = document.getElementById('task-location-input');
const taskLinksList = document.getElementById('task-links-list');
const btnAddLinkField = document.getElementById('btn-add-link-field');

// 刪除對話框 DOM
const deleteScopeModal = document.getElementById('delete-scope-modal');
const closeDeleteScopeModalBtn = document.getElementById('close-delete-scope-modal-btn');
const confirmDeleteScopeBtn = document.getElementById('confirm-delete-scope-btn');
const cancelDeleteScopeBtn = document.getElementById('cancel-delete-scope-btn');
let deletingTargetTask = null;

// 全域狀態
let currentMode = 'personal';
let currentDate = new Date();
let selectedDateStr = formatDate(new Date());
let editingTaskId = null;
let editingCourseId = null;
let selectedAttDateStr = '';
let editingSubtaskTarget = null;

// 重複設定暫存
let pendingRepeatConfig = null;

// 預設顏色選項
const PRESET_BASE_COLORS = [
  { name: '暗紅', hex: '#9f1239' },
  { name: '桃紅', hex: '#e11d48' },
  { name: '珊瑚紅', hex: '#f87171' },
  { name: '鮮紅', hex: '#dc2626' },
  { name: '紅橙', hex: '#ea580c' },
  { name: '橙', hex: '#f97316' },
  { name: '深黃', hex: '#d97706' },
  { name: '明黃', hex: '#f59e0b' },
  { name: '暖黃', hex: '#fbbf24' },
  { name: '亮黃', hex: '#facc15' },
  { name: '淺黃', hex: '#fef08a' },
  { name: '黃綠', hex: '#84cc16' },
  { name: '草綠', hex: '#65a30d' },
  { name: '深綠', hex: '#15803d' },
  { name: '薄荷綠', hex: '#10b981' },
  { name: '藍綠', hex: '#0d9488' },
  { name: '天藍', hex: '#0284c7' },
  { name: '亮藍', hex: '#2563eb' },
  { name: '灰藍', hex: '#4f46e5' },
  { name: '深藍', hex: '#1d4ed8' },
  { name: '淺紫', hex: '#a855f7' },
  { name: '紫', hex: '#9333ea' },
  { name: '深紫', hex: '#7e22ce' },
  { name: '棕', hex: '#78350f' },
  { name: '深灰', hex: '#4b5563' },
  { name: '淺灰', hex: '#9ca3af' }
];

let selectedColorHex = '#2563eb';

const DEFAULT_COLOR_LEGENDS = PRESET_BASE_COLORS.slice(0, 11).map((c, i) => ({
  id: `c-base-${i}`,
  color: c.hex,
  label: c.name
}));

let colorLegends = JSON.parse(localStorage.getItem('calendar_color_legends') || 'null') || [...DEFAULT_COLOR_LEGENDS];
let isLegendHidden = JSON.parse(localStorage.getItem('calendar_is_legend_hidden') || 'false');

let personalColorLegends = JSON.parse(localStorage.getItem('calendar_personal_color_legends') || 'null') || [...DEFAULT_COLOR_LEGENDS];
let isPersonalLegendHidden = JSON.parse(localStorage.getItem('calendar_is_personal_legend_hidden') || 'false');

let semesters = [
  {
    id: 'sem_115_1',
    name: '115-1',
    startDate: '2026-09-07',
    endDate: '2026-12-25',
    isLinkedToWeek: true,
    courses: []
  }
];

let selectedSemesterId = 'sem_115_1';
let editingSemesterId = null;
let currentWeekOffset = 0;

// 課程種類與預設 RGB 顏色 (依使用者指定)
const COURSE_COLOR_PRESETS = [
  { category: '系必修', label: '系必修', hex: '#34d6fe', rgb: '52/214/254' },
  { category: '通識', label: '通識', hex: '#ffb6c1', rgb: '255/182/193' },
  { category: '系選修', label: '系選修', hex: '#7de173', rgb: '125/225/115' },
  { category: '英文', label: '英文', hex: '#ffaf64', rgb: '255/175/100' },
  { category: '國文', label: '國文', hex: '#fae66e', rgb: '250/230/110' },
  { category: '體育', label: '體育', hex: '#9e9e9e', rgb: '158/158/158' },
  { category: '社團', label: '社團', hex: '#e8b8ff', rgb: '232/184/255' }
];

const EXTRA_CATEGORY_COLORS = {
  '社會實踐': '#10b981',
  '自由選修': '#8b5cf6',
  '其他': '#64748b'
};

const GRADE_POINTS_43 = {
  'A+': 4.3, 'A': 4.0, 'A-': 3.7,
  'B+': 3.3, 'B': 3.0, 'B-': 2.7,
  'C+': 2.3, 'C': 2.0, 'C-': 1.7,
  'D': 1.0, 'F': 0.0
};

const GRADE_POINTS_40 = {
  'A+': 4.0, 'A': 4.0, 'A-': 3.7,
  'B+': 3.3, 'B': 3.0, 'B-': 2.7,
  'C+': 2.3, 'C': 2.0, 'C-': 1.7,
  'D': 1.0, 'F': 0.0
};

const PASSING_GRADES = new Set(['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'P']);

function getDefaultGraduationSettings() {
  return {
    totalCredits: 128,
    gpaScale: 4.3,
    domainTargets: {
      '系必修': 71,
      '系選修': 0,
      '通識': 15,
      '國文': 6,
      '英文': 12,
      '社會實踐': 1,
      '自由選修': 0,
      '體育': 0,
      '社團': 0
    }
  };
}

let graduationSettings = getDefaultGraduationSettings();
let gpaChartScope = 'overall'; // 'overall' | 'major'
let showGpaSettingsPanel = false;
let gpaActiveSemesterId = '';
let pendingImportedCourses = [];

let tasks = JSON.parse(localStorage.getItem('calendar_tasks') || 'null') || [];
let personalTasks = JSON.parse(localStorage.getItem('calendar_personal_tasks') || 'null') || [];
let subtaskPageTasks = JSON.parse(localStorage.getItem('calendar_subtask_page_tasks') || 'null') || [];
let courseAttendance = {};
let courseTimeOverrides = {};

let monthlyGoals = JSON.parse(localStorage.getItem('calendar_monthly_goals') || '[]');
if (!Array.isArray(monthlyGoals)) {
  monthlyGoals = [];
}

if (subtaskDateInput) subtaskDateInput.value = selectedDateStr;
initTimeLabels();
initPresetColorPalette();
renderView();

// Firebase Auth
const handleSignIn = () => {
  signInWithPopup(auth, googleProvider).catch((err) => {
    console.error("登入失敗:", err);
    alert("Google 登入失敗！");
  });
};

const handleSignOut = () => {
  signOut(auth).then(() => alert("已成功登出！"));
};

if (loginBtn) loginBtn.addEventListener('click', handleSignIn);
if (sidebarLoginBtn) sidebarLoginBtn.addEventListener('click', handleSignIn);
if (logoutBtn) logoutBtn.addEventListener('click', handleSignOut);
if (sidebarLogoutBtn) sidebarLogoutBtn.addEventListener('click', handleSignOut);

onAuthStateChanged(auth, (user) => {
  if (user) {
    currentUser = user;
    if (userPhoto) userPhoto.src = user.photoURL || '';
    if (userName) userName.textContent = user.displayName || '使用者';
    if (userInfoSection) userInfoSection.style.display = 'flex';
    if (loginBtn) loginBtn.style.display = 'none';

    if (sidebarUserPhoto) sidebarUserPhoto.src = user.photoURL || '';
    if (sidebarUserName) sidebarUserName.textContent = user.displayName || '使用者';
    if (sidebarUserInfo) sidebarUserInfo.style.display = 'flex';
    if (sidebarLoginBtn) sidebarLoginBtn.style.display = 'none';

    docRef = doc(db, "users", currentUser.uid, "data", "miniTaskManagerData");

    if (unsubscribeFirestore) unsubscribeFirestore();
    unsubscribeFirestore = onSnapshot(docRef, (snapshot) => {
      if (snapshot.exists()) {
        const cloudData = snapshot.data();
        tasks = cloudData.tasks || [];
        personalTasks = cloudData.personalTasks || [];
        subtaskPageTasks = cloudData.subtaskPageTasks || [];
        semesters = cloudData.semesters || semesters;
        selectedSemesterId = cloudData.selectedSemesterId || selectedSemesterId;
        courseAttendance = cloudData.courseAttendance || {};
        courseTimeOverrides = cloudData.courseTimeOverrides || {};

        if (cloudData.colorLegends && Array.isArray(cloudData.colorLegends)) {
          colorLegends = cloudData.colorLegends;
          localStorage.setItem('calendar_color_legends', JSON.stringify(colorLegends));
        }
        if (cloudData.isLegendHidden !== undefined) {
          isLegendHidden = !!cloudData.isLegendHidden;
          localStorage.setItem('calendar_is_legend_hidden', JSON.stringify(isLegendHidden));
        }

        if (cloudData.personalColorLegends && Array.isArray(cloudData.personalColorLegends)) {
          personalColorLegends = cloudData.personalColorLegends;
          localStorage.setItem('calendar_personal_color_legends', JSON.stringify(personalColorLegends));
        }
        if (cloudData.isPersonalLegendHidden !== undefined) {
          isPersonalLegendHidden = !!cloudData.isPersonalLegendHidden;
          localStorage.setItem('calendar_is_personal_legend_hidden', JSON.stringify(isPersonalLegendHidden));
        }
        if (cloudData.monthlyGoals && Array.isArray(cloudData.monthlyGoals)) {
          monthlyGoals = cloudData.monthlyGoals;
          localStorage.setItem('calendar_monthly_goals', JSON.stringify(monthlyGoals));
        }
        if (cloudData.graduationSettings && typeof cloudData.graduationSettings === 'object') {
          const def = getDefaultGraduationSettings();
          graduationSettings = {
            ...def,
            ...cloudData.graduationSettings,
            domainTargets: { ...def.domainTargets, ...(cloudData.graduationSettings.domainTargets || {}) }
          };
        }
      }
      renderView();
      if (taskModal && taskModal.style.display === 'flex') {
        const mc = taskModal.querySelector('.modal-content');
        const prevScroll = mc ? mc.scrollTop : 0;
        renderModalTasks();
        if (mc) mc.scrollTop = prevScroll;
      }
    });

  } else {
    currentUser = null;
    if (userInfoSection) userInfoSection.style.display = 'none';
    if (loginBtn) loginBtn.style.display = 'flex';

    if (sidebarUserInfo) sidebarUserInfo.style.display = 'none';
    if (sidebarLoginBtn) sidebarLoginBtn.style.display = 'block';

    if (unsubscribeFirestore) unsubscribeFirestore();
    docRef = null;
    tasks = [];
    personalTasks = [];
    subtaskPageTasks = [];
    courseAttendance = {};
    courseTimeOverrides = {};
    graduationSettings = getDefaultGraduationSettings();
    monthlyGoals = [];
    localStorage.setItem('calendar_monthly_goals', JSON.stringify(monthlyGoals));
    renderView();
  }
});

function cleanDataForFirestore(obj) {
  if (Array.isArray(obj)) return obj.map(cleanDataForFirestore);
  if (obj !== null && typeof obj === 'object') {
    const cleaned = {};
    for (const [k, v] of Object.entries(obj)) {
      if (v !== undefined) cleaned[k] = cleanDataForFirestore(v);
    }
    return cleaned;
  }
  return obj;
}

function saveAllDataToFirebase(showAlertIfLoggedOut = false) {
  try {
    localStorage.setItem('calendar_color_legends', JSON.stringify(colorLegends));
    localStorage.setItem('calendar_is_legend_hidden', JSON.stringify(isLegendHidden));
    localStorage.setItem('calendar_personal_color_legends', JSON.stringify(personalColorLegends));
    localStorage.setItem('calendar_is_personal_legend_hidden', JSON.stringify(isPersonalLegendHidden));
    localStorage.setItem('calendar_monthly_goals', JSON.stringify(monthlyGoals));
  } catch (e) {
    console.warn("localStorage write error:", e);
  }

  if (!currentUser || !docRef) {
    if (showAlertIfLoggedOut) {
      alert("提示：登入 Google 帳號可將資料與雲端即時同步！");
    }
    return;
  }

  const rawPayload = {
    tasks: tasks,
    personalTasks: personalTasks,
    subtaskPageTasks: subtaskPageTasks,
    semesters: semesters,
    selectedSemesterId: selectedSemesterId,
    courseAttendance: courseAttendance,
    courseTimeOverrides: courseTimeOverrides,
    colorLegends: colorLegends,
    isLegendHidden: isLegendHidden,
    personalColorLegends: personalColorLegends,
    isPersonalLegendHidden: isPersonalLegendHidden,
    monthlyGoals: monthlyGoals,
    graduationSettings: graduationSettings,
    updatedAt: new Date().toISOString()
  };

  const cleanedPayload = cleanDataForFirestore(rawPayload);

  setDoc(docRef, cleanedPayload, { merge: true }).catch((err) => {
    console.error("Firebase 寫入失敗:", err);
  });
}

function initPresetColorPalette() {
  const container = document.getElementById('preset-color-palette');
  const preview = document.getElementById('selected-color-preview');
  if (!container) return;

  container.innerHTML = '';
  PRESET_BASE_COLORS.forEach((color) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'preset-color-btn';
    btn.style.backgroundColor = color.hex;
    btn.title = color.name;
    btn.dataset.hex = color.hex;

    if (color.hex === selectedColorHex) {
      btn.classList.add('selected');
    }

    btn.addEventListener('click', () => {
      document.querySelectorAll('#preset-color-palette .preset-color-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      selectedColorHex = color.hex;
      if (preview) preview.style.backgroundColor = selectedColorHex;
    });

    container.appendChild(btn);
  });

  if (preview) preview.style.backgroundColor = selectedColorHex;
}

function initLegendColorPalette() {
  const container = document.getElementById('legend-color-palette');
  if (!container) return;

  container.innerHTML = '';
  PRESET_BASE_COLORS.forEach((color, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'preset-color-btn';
    btn.style.backgroundColor = color.hex;
    btn.title = color.name;

    if (color.hex === legendSelectedColorHex || (idx === 7 && !legendSelectedColorHex)) {
      btn.classList.add('selected');
      legendSelectedColorHex = color.hex;
    }

    btn.addEventListener('click', () => {
      document.querySelectorAll('#legend-color-palette .preset-color-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      legendSelectedColorHex = color.hex;
    });

    container.appendChild(btn);
  });
}

function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatSlashDate(date) {
  return `${date.getMonth() + 1}/${date.getDate()}`;
}

function formatPaddedSlashDate(date) {
  return `${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getDate()).padStart(2, '0')}`;
}

function getCurrentSemester() {
  return semesters.find((s) => s.id === selectedSemesterId) || semesters[0];
}

function getLinkedSemester() {
  return semesters.find((s) => s.isLinkedToWeek);
}

function calculateMaxWeeks(sem) {
  if (!sem) return 16;
  const start = new Date(sem.startDate);
  const end = new Date(sem.endDate);
  const diffTime = end.getTime() - start.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(Math.ceil(diffDays / 7), 1);
}

function calculateCurrentSemesterWeek(sem) {
  if (!sem) return 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = new Date(sem.startDate);
  start.setHours(0, 0, 0, 0);
  if (today < start) return 0;
  const diffTime = today.getTime() - start.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  const maxWeeks = calculateMaxWeeks(sem);
  return Math.min(Math.max(Math.floor(diffDays / 7), 0), maxWeeks - 1);
}

function sortTasksByChronologicalOrder(taskList) {
  return taskList.sort((a, b) => {
    const dateA = a.startDate || a.date || '';
    const dateB = b.startDate || b.date || '';
    if (dateA !== dateB) return dateA.localeCompare(dateB);
    const timeA = a.startTime || '00:00';
    const timeB = b.startTime || '00:00';
    return timeA.localeCompare(timeB);
  });
}

function isTaskUrgent(taskDateStr) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tDate = new Date(taskDateStr);
  tDate.setHours(0, 0, 0, 0);
  return Math.ceil((tDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)) <= 7;
}

function isTaskInDate(task, targetDateStr) {
  const start = task.startDate || task.date;
  const end = task.endDate || task.startDate || task.date;
  if (!start) return false;
  return targetDateStr >= start && targetDateStr <= (end || start);
}

function populateTimeLabels(container) {
  if (!container) return;
  container.innerHTML = '';
  for (let i = 0; i < 24; i++) {
    const label = document.createElement('div');
    label.className = 'time-label';
    label.textContent = `${String(i).padStart(2, '0')}:00`;
    container.appendChild(label);
  }
}

function initTimeLabels() {
  populateTimeLabels(timeLabels);
  populateTimeLabels(subtaskTimeLabels);
}

function checkAndShowMobileGuide(mode) {
  if (window.innerWidth > 768) return;

  const key = `mobile_guide_shown_${mode}`;
  if (localStorage.getItem(key)) return;

  const guideInfos = {
    personal: { title: '📆 個人行程安排指南', icon: '📆', desc: '此頁面用於規劃個人專屬行程安排，點擊任意日期即可新增或編輯行程。' },
    month: { title: '📅 主月檢視指南', icon: '📅', desc: '此頁面用於規劃與管理主要任務與長期行程，點擊任意日期即可開始新增或修改行程。' },
    week: { title: '📊 周檢視指南', icon: '📊', desc: '此頁面自動整合主要任務與學期課表，提供 24 小時時段檢視，掌握一週精確時間安排。' },
    matrix: { title: '📌 艾森豪象限表指南', icon: '📌', desc: '依緊急性與重要性自動分類任務優先順序，讓您優先處理重要且緊急的事項。' },
    course: { title: '🎓 課程頁面指南', icon: '🎓', desc: '可新增學期方案與每週課程，記錄每日出缺席與考試狀態，並可啟用連結至周檢視。' },
    goals: { title: '🎯 月目標計畫指南', icon: '🎯', desc: '設定當月目標、切換 ❌ / ✅ / ✎ 狀態、撰寫簡短說明文與當月愛歌復盤！' },
    subtask: { title: '📝 任務細項安排指南', icon: '📝', desc: '單向修改或新增僅屬於本頁面的細項劃分，不影響主月檢視的大任務架構。' },
    overdue: { title: '⚠️ 逾期事項指南', icon: '⚠️', desc: '彙整所有已過期且未完成的事項，可在此快捷改期或打勾標示完成。' }
  };

  const info = guideInfos[mode];
  if (info) {
    guideModalTitle.textContent = info.title;
    guideModalIcon.textContent = info.icon;
    guideModalDesc.textContent = info.desc;
    guideModal.style.display = 'flex';
    localStorage.setItem(key, 'true');
  }
}

if (closeGuideModalBtn) {
  closeGuideModalBtn.addEventListener('click', () => {
    guideModal.style.display = 'none';
  });
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderView() {
  if (personalView) personalView.classList.add('hidden');
  if (monthView) monthView.classList.add('hidden');
  if (monthlyGoalsView) monthlyGoalsView.classList.add('hidden');
  if (weekView) weekView.classList.add('hidden');
  if (matrixView) matrixView.classList.add('hidden');
  if (overdueView) overdueView.classList.add('hidden');
  if (subtaskView) subtaskView.classList.add('hidden');
  if (courseView) courseView.classList.add('hidden');

  if (navBtnsGroup) navBtnsGroup.style.display = 'flex';
  if (todayBtn) todayBtn.style.display = 'inline-block';

  checkAndShowMobileGuide(currentMode);

  if (currentMode === 'personal' && personalView) {
    personalView.classList.remove('hidden');
    if (viewGuideText) viewGuideText.textContent = '此頁面用於規劃與管理個人專屬行程安排。';
    renderPersonalCalendar();
    renderColorLegend();
  } else if (currentMode === 'month' && monthView) {
    monthView.classList.remove('hidden');

    if (monthSubviewCalendarContainer) monthSubviewCalendarContainer.classList.toggle('hidden', monthViewSubMode !== 'calendar');
    if (monthSubviewMatrixContainer) monthSubviewMatrixContainer.classList.toggle('hidden', monthViewSubMode !== 'matrix');
    if (monthSubviewOverdueContainer) monthSubviewOverdueContainer.classList.toggle('hidden', monthViewSubMode !== 'overdue');

    if (monthSubviewCalendarBtn) monthSubviewCalendarBtn.classList.toggle('active', monthViewSubMode === 'calendar');
    if (monthSubviewMatrixBtn) monthSubviewMatrixBtn.classList.toggle('active', monthViewSubMode === 'matrix');
    if (monthSubviewOverdueBtn) monthSubviewOverdueBtn.classList.toggle('active', monthViewSubMode === 'overdue');

    if (monthViewSubMode === 'calendar') {
      if (navBtnsGroup) navBtnsGroup.style.display = 'flex';
      if (todayBtn) todayBtn.style.display = 'inline-block';
      if (viewGuideText) viewGuideText.textContent = '此頁面用於規劃與管理主要任務與長期行程。';
      renderCalendar();
      renderColorLegend();
    } else if (monthViewSubMode === 'matrix') {
      if (navBtnsGroup) navBtnsGroup.style.display = 'none';
      if (todayBtn) todayBtn.style.display = 'none';
      if (viewTitle) viewTitle.textContent = 'Eisenhower Matrix 艾森豪象限表';
      if (viewGuideText) viewGuideText.textContent = '依緊急性與重要性分類任務優先順序';
      renderMatrixView();
    } else if (monthViewSubMode === 'overdue') {
      if (navBtnsGroup) navBtnsGroup.style.display = 'none';
      if (todayBtn) todayBtn.style.display = 'none';
      if (viewTitle) viewTitle.textContent = 'Overdue Tasks 逾期未完成事項';
      if (viewGuideText) viewGuideText.textContent = '';
      renderOverdueView();
    }
  } else if (currentMode === 'goals' && monthlyGoalsView) {
    monthlyGoalsView.classList.remove('hidden');
    if (navBtnsGroup) navBtnsGroup.style.display = 'none';
    if (todayBtn) todayBtn.style.display = 'none';
    if (viewTitle) viewTitle.textContent = activeGoalMonthId ? '月目標詳細' : '《月計畫》';
    if (viewGuideText) viewGuideText.textContent = '月份目標訂定、狀態切換與簡短說明文紀錄';
    renderMonthlyGoalsView();
  } else if (currentMode === 'week' && weekView) {
    weekView.classList.remove('hidden');
    if (viewGuideText) viewGuideText.textContent = '此頁面自動整合主要任務與學期課表，提供週次 24 小時時間軸檢視。';
    renderWeekView();
  } else if (currentMode === 'matrix') {
    currentMode = 'month';
    monthViewSubMode = 'matrix';
    renderView();
    return;
  } else if (currentMode === 'overdue') {
    currentMode = 'month';
    monthViewSubMode = 'overdue';
    renderView();
    return;
  } else if (currentMode === 'subtask' && subtaskView) {
    subtaskView.classList.remove('hidden');
    if (viewGuideText) viewGuideText.textContent = '可在此頁面單向修改或新增僅屬於本頁面的任務，不連動到主月檢視的大任務頁面';
    renderSubtaskView();
  } else if (currentMode === 'course' && courseView) {
    courseView.classList.remove('hidden');
    if (navBtnsGroup) navBtnsGroup.style.display = 'none';
    if (todayBtn) todayBtn.style.display = 'none';
    const curSem = getCurrentSemester();
    if (viewTitle) viewTitle.textContent = `🎓 課程管理頁面 (${curSem ? curSem.name : ''})`;
    if (viewGuideText) viewGuideText.textContent = '新增不同學年的課程，並切換啟用哪一個學期連結至周檢視。';
    renderCourseView();
  }
}

function renderColorLegend() {
  const isPersonal = currentMode === 'personal';
  const targetBar = isPersonal ? personalColorLegendBar : colorLegendBar;
  const targetContainer = isPersonal ? personalShowLegendContainer : showLegendContainer;
  const targetItems = isPersonal ? personalLegendItems : legendItems;
  const currentLegends = isPersonal ? personalColorLegends : colorLegends;
  const hiddenFlag = isPersonal ? isPersonalLegendHidden : isLegendHidden;

  if (!targetBar || !targetItems) return;

  if (hiddenFlag) {
    targetBar.style.display = 'none';
    if (targetContainer) targetContainer.style.display = 'block';
  } else {
    targetBar.style.display = 'flex';
    if (targetContainer) targetContainer.style.display = 'none';
  }

  targetItems.innerHTML = '';
  currentLegends.forEach((item) => {
    const itemDiv = document.createElement('div');
    itemDiv.className = 'legend-item';

    const dot = document.createElement('span');
    dot.className = 'legend-dot';
    dot.style.backgroundColor = item.color;

    const labelSpan = document.createElement('span');
    labelSpan.className = 'legend-label-text';
    labelSpan.textContent = item.label;

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'legend-del-btn';
    delBtn.innerHTML = '&times;';
    delBtn.title = '刪除此顏色說明';
    delBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (isPersonal) {
        personalColorLegends = personalColorLegends.filter(l => l.id !== item.id);
      } else {
        colorLegends = colorLegends.filter(l => l.id !== item.id);
      }
      saveAllDataToFirebase();
      renderColorLegend();
    });

    itemDiv.appendChild(dot);
    itemDiv.appendChild(labelSpan);
    itemDiv.appendChild(delBtn);

    targetItems.appendChild(itemDiv);
  });
}

[btnAddLegend, personalBtnAddLegend].forEach(btn => {
  if (btn) {
    btn.addEventListener('click', () => {
      initLegendColorPalette();
      if (legendLabelInput) legendLabelInput.value = '';
      if (legendModal) legendModal.style.display = 'flex';
    });
  }
});

if (closeLegendModalBtn) {
  closeLegendModalBtn.addEventListener('click', () => {
    if (legendModal) legendModal.style.display = 'none';
  });
}

if (saveLegendBtn) {
  saveLegendBtn.addEventListener('click', () => {
    const label = legendLabelInput ? legendLabelInput.value.trim() : '';
    if (!label) {
      alert('請輸入代表意義名稱！');
      return;
    }

    const newLegend = {
      id: `c-custom-${Date.now()}`,
      color: legendSelectedColorHex,
      label: label
    };

    if (currentMode === 'personal') {
      personalColorLegends.push(newLegend);
    } else {
      colorLegends.push(newLegend);
    }

    saveAllDataToFirebase();
    if (legendModal) legendModal.style.display = 'none';
    renderColorLegend();
  });
}

// 取得月曆視圖需顯示的完整天數（包含前月補齊、當月、次月補齊以填滿整週）
function getMonthCalendarDays(year, month) {
  const days = [];
  const firstDayIndex = new Date(year, month, 1).getDay(); // 0(週日) 至 6(週六)
  const totalDays = new Date(year, month + 1, 0).getDate();
  const prevMonthTotalDays = new Date(year, month, 0).getDate();

  // 1. 前一個月補齊天數 (Leading days)
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const d = prevMonthTotalDays - i;
    const dateObj = new Date(year, month - 1, d);
    days.push({
      dateObj,
      dateStr: formatDate(dateObj),
      dayNumber: d,
      displayLabel: `${dateObj.getMonth() + 1}/${d}`,
      isCurrentMonth: false,
      isPrevMonth: true
    });
  }

  // 2. 當月天數 (Current month days)
  for (let d = 1; d <= totalDays; d++) {
    const dateObj = new Date(year, month, d);
    days.push({
      dateObj,
      dateStr: formatDate(dateObj),
      dayNumber: d,
      displayLabel: String(d),
      isCurrentMonth: true
    });
  }

  // 3. 下一個月補齊天數 (Trailing days to complete the week)
  const remainingDays = (7 - (days.length % 7)) % 7;
  for (let d = 1; d <= remainingDays; d++) {
    const dateObj = new Date(year, month + 1, d);
    days.push({
      dateObj,
      dateStr: formatDate(dateObj),
      dayNumber: d,
      displayLabel: `${dateObj.getMonth() + 1}/${d}`,
      isCurrentMonth: false,
      isNextMonth: true
    });
  }

  return days;
}

// 個人行程安排月檢視渲染
function renderPersonalCalendar() {
  if (!personalCalendarDays) return;
  personalCalendarDays.innerHTML = '';
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  if (viewTitle) viewTitle.textContent = `${year}年 ${month + 1}月`;

  const todayStr = formatDate(new Date());
  const calendarGridDays = getMonthCalendarDays(year, month);

  calendarGridDays.forEach(({ dateStr, displayLabel, isCurrentMonth }) => {
    const dayCell = document.createElement('div');
    dayCell.className = isCurrentMonth ? 'day-cell' : 'day-cell other-month';

    const headerDiv = document.createElement('div');
    headerDiv.className = 'cell-header';

    const dayNumSpan = document.createElement('span');
    dayNumSpan.className = 'day-number';
    dayNumSpan.textContent = displayLabel;
    if (dateStr === todayStr) dayNumSpan.classList.add('today-num');

    headerDiv.appendChild(dayNumSpan);
    dayCell.appendChild(headerDiv);

    const tasksContainer = document.createElement('div');
    tasksContainer.className = 'cell-tasks';

    let cellTasks = personalTasks.filter((t) => isTaskInDate(t, dateStr));
    cellTasks = sortTasksByChronologicalOrder(cellTasks);

    cellTasks.forEach((task) => {
      const taskBadge = document.createElement('div');
      taskBadge.className = 'task-badge';

      const isRecurringTask = !!(task.seriesId || task.repeatConfig);
      if (isRecurringTask) taskBadge.classList.add('is-recurring');

      if (task.color) {
        taskBadge.style.backgroundColor = task.color + '22';
        taskBadge.style.color = task.color;
        taskBadge.style.borderLeft = `3px solid ${task.color}`;
      }

      const impMark = task.important ? '❗ ' : '';
      const isMultiDay = task.startDate && task.endDate && task.startDate !== task.endDate;
      const multiDayTag = isMultiDay ? ' (跨日)' : '';

      taskBadge.textContent = `${impMark}${task.text}${multiDayTag}`;
      tasksContainer.appendChild(taskBadge);
    });

    dayCell.appendChild(tasksContainer);

    dayCell.addEventListener('click', () => {
      selectedDateStr = dateStr;
      openModal();
    });

    personalCalendarDays.appendChild(dayCell);
  });
}

// 主月檢視渲染
function renderCalendar() {
  if (!calendarDays) return;
  calendarDays.innerHTML = '';
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  if (viewTitle) viewTitle.textContent = `${year}年 ${month + 1}月`;

  const todayStr = formatDate(new Date());
  const calendarGridDays = getMonthCalendarDays(year, month);

  calendarGridDays.forEach(({ dateStr, displayLabel, isCurrentMonth }) => {
    const dayCell = document.createElement('div');
    dayCell.className = isCurrentMonth ? 'day-cell' : 'day-cell other-month';

    const headerDiv = document.createElement('div');
    headerDiv.className = 'cell-header';

    const dayNumSpan = document.createElement('span');
    dayNumSpan.className = 'day-number';
    dayNumSpan.textContent = displayLabel;
    if (dateStr === todayStr) dayNumSpan.classList.add('today-num');

    headerDiv.appendChild(dayNumSpan);
    dayCell.appendChild(headerDiv);

    const tasksContainer = document.createElement('div');
    tasksContainer.className = 'cell-tasks';

    let cellTasks = tasks.filter((t) => isTaskInDate(t, dateStr));
    cellTasks = sortTasksByChronologicalOrder(cellTasks);

    cellTasks.forEach((task) => {
      const taskBadge = document.createElement('div');
      taskBadge.className = 'task-badge';
      if (task.completed) taskBadge.classList.add('completed');

      const isRecurringTask = !!(task.seriesId || task.repeatConfig);
      if (isRecurringTask) taskBadge.classList.add('is-recurring');

      if (!task.completed && task.color) {
        taskBadge.style.backgroundColor = task.color + '22';
        taskBadge.style.color = task.color;
        taskBadge.style.borderLeft = `3px solid ${task.color}`;
      }

      const impMark = task.important ? '❗ ' : '';
      const isMultiDay = task.startDate && task.endDate && task.startDate !== task.endDate;
      const multiDayTag = isMultiDay ? ' (跨日)' : '';

      taskBadge.textContent = `${impMark}${task.text}${multiDayTag}`;
      tasksContainer.appendChild(taskBadge);
    });

    dayCell.appendChild(tasksContainer);

    dayCell.addEventListener('click', () => {
      selectedDateStr = dateStr;
      openModal();
    });

    calendarDays.appendChild(dayCell);
  });
}

function getActiveCourseEventsForDate(dateStr) {
  const linkedSem = getLinkedSemester();
  if (!linkedSem) return [];

  const targetDate = new Date(dateStr);
  const semStart = new Date(linkedSem.startDate);
  const semEnd = new Date(linkedSem.endDate);
  if (targetDate < semStart || targetDate > semEnd) return [];

  const dayOfWeek = targetDate.getDay();
  const matchedCourses = (linkedSem.courses || []).filter((c) => Number(c.dayOfWeek) === dayOfWeek);

  const activeEvents = [];
  matchedCourses.forEach((c) => {
    const key = `${linkedSem.id}_${c.id}_${dateStr}`;
    const status = courseAttendance[key] || '出席';

    if (status !== '停課' && status !== '請假') {
      const isExam = status === '期中考' || status === '期末考';
      const timeOverride = courseTimeOverrides[key];
      const startTime = timeOverride ? timeOverride.startTime : c.startTime;
      const endTime = timeOverride ? timeOverride.endTime : c.endTime;

      activeEvents.push({
        id: 'course_event_' + key,
        courseId: c.id,
        semesterId: linkedSem.id,
        courseObj: c,
        text: isExam ? `📝 ${c.name} ${status}` : `📚 ${c.name} (${c.location || ''})`,
        startTime: startTime,
        endTime: endTime,
        color: isExam ? '#eb5757' : (c.color || '#ffb6c1'),
        date: dateStr,
        startDate: dateStr,
        endDate: dateStr,
        isCourse: true
      });
    }
  });

  return activeEvents;
}

function renderCourseView() {
  if (!semesterTabsBar || !courseDaysGrid) return;

  const curSem = getCurrentSemester();
  if (!curSem) return;

  if (viewTitle) viewTitle.textContent = `🎓 課程管理頁面 (${curSem.name})`;

  semesterTabsBar.innerHTML = '';
  semesters.forEach((sem) => {
    const tabBtn = document.createElement('button');
    tabBtn.className = 'btn-secondary';
    if (sem.id === selectedSemesterId) {
      tabBtn.style.backgroundColor = '#e8f0fe';
      tabBtn.style.color = '#1a73e8';
      tabBtn.style.fontWeight = 'bold';
    }
    tabBtn.innerHTML = `${sem.name} ${sem.isLinkedToWeek ? '🔗' : ''}`;
    tabBtn.addEventListener('click', () => {
      selectedSemesterId = sem.id;
      currentWeekOffset = calculateCurrentSemesterWeek(sem);
      renderCourseView();
    });
    semesterTabsBar.appendChild(tabBtn);
  });

  if (toggleLinkWeekBtn) {
    if (curSem.isLinkedToWeek) {
      toggleLinkWeekBtn.textContent = '🔗 連結至周檢視：已開啟';
      toggleLinkWeekBtn.style.backgroundColor = '#27ae60';
      toggleLinkWeekBtn.style.color = '#ffffff';
    } else {
      toggleLinkWeekBtn.textContent = '🔗 連結至周檢視：已關閉';
      toggleLinkWeekBtn.style.backgroundColor = '#ffffff';
      toggleLinkWeekBtn.style.color = '#3c4043';
    }
  }

  courseDaysGrid.innerHTML = '';
  const semStart = new Date(curSem.startDate);
  const maxWeeks = calculateMaxWeeks(curSem);

  const weekStart = new Date(semStart);
  weekStart.setDate(semStart.getDate() + currentWeekOffset * 7);

  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 4);

  if (courseWeekTitle) {
    courseWeekTitle.textContent = `${curSem.name} - 第 ${currentWeekOffset + 1} 週 / 共 ${maxWeeks} 週 (${formatSlashDate(weekStart)} - ${formatSlashDate(weekEnd)})`;
  }

  for (let i = 0; i < 5; i++) {
    const dayDate = new Date(weekStart);
    dayDate.setDate(weekStart.getDate() + i);
    const dayDateStr = formatDate(dayDate);
    const dayOfWeek = dayDate.getDay();

    const col = document.createElement('div');
    col.className = 'course-day-col';

    const header = document.createElement('div');
    header.className = 'course-day-header';
    header.textContent = formatPaddedSlashDate(dayDate);
    col.appendChild(header);

    let dayCourses = (curSem.courses || []).filter((c) => Number(c.dayOfWeek) === dayOfWeek);
    dayCourses.sort((a, b) => (a.startTime || '00:00').localeCompare(b.startTime || '00:00'));

    dayCourses.forEach((c) => {
      const key = `${curSem.id}_${c.id}_${dayDateStr}`;
      const status = courseAttendance[key] || '出席';
      const timeOverride = courseTimeOverrides[key];
      const displayStart = timeOverride ? timeOverride.startTime : c.startTime;
      const displayEnd = timeOverride ? timeOverride.endTime : c.endTime;

      const card = document.createElement('div');
      card.className = 'course-card';

      if (status === '停課' || status === '請假') {
        card.classList.add('cancelled');
      }

      if (status === '期中考' || status === '期末考') {
        card.style.backgroundColor = '#fce8e6';
        card.style.borderLeft = '5px solid #eb5757';
      } else if (status !== '停課' && status !== '請假') {
        card.style.backgroundColor = '#f1f3f4';
        card.style.borderLeft = `4px solid ${c.color || '#ffb6c1'}`;
      }

      const isWarning = status === '遲到' || status === '曠課';
      const statusClass = status === '期中考' || status === '期末考' ? 'status-exam' : ((status === '停課' || status === '請假') ? 'status-cancelled' : (isWarning ? 'status-warning' : ''));
      const creditsVal = c.credits !== undefined && c.credits !== '' ? Number(c.credits) : null;
      const catText = c.category || inferCourseCategoryByColor(c.color);

      card.innerHTML = `
        <div class="course-name">${escapeHtml(c.name)}</div>
        <div class="course-time">🕒 ${escapeHtml(displayStart)} - ${escapeHtml(displayEnd)}${timeOverride ? ' (已調整)' : ''}</div>
        ${c.location ? `<div class="course-loc">📍 ${escapeHtml(c.location)}</div>` : ''}
        <div class="course-card-meta">
          ${catText ? `<span class="course-meta-pill">${escapeHtml(catText)}</span>` : ''}
          ${creditsVal !== null ? `<span class="course-meta-pill">${creditsVal} 學分</span>` : ''}
          ${c.grade ? `<span class="course-meta-pill grade-pill">成績: ${escapeHtml(c.grade)}</span>` : ''}
        </div>
        <div class="course-status-badge ${statusClass}">狀態: ${status}</div>
      `;

      card.addEventListener('click', () => {
        openCourseEditModal(c, dayDateStr);
      });

      col.appendChild(card);
    });

    courseDaysGrid.appendChild(col);
  }
}

if (toggleLinkWeekBtn) {
  toggleLinkWeekBtn.addEventListener('click', () => {
    const curSem = getCurrentSemester();
    if (!curSem) return;

    const willLink = !curSem.isLinkedToWeek;
    semesters.forEach((s) => s.isLinkedToWeek = false);
    curSem.isLinkedToWeek = willLink;

    saveAllDataToFirebase();
    renderCourseView();
  });
}

function openNewSemesterModal() {
  editingSemesterId = null;
  if (semesterModalTitle) semesterModalTitle.textContent = '新增學期方案';
  document.getElementById('sem-name').value = '';
  document.getElementById('sem-start-date').value = formatDate(new Date());
  const defaultEnd = new Date();
  defaultEnd.setMonth(defaultEnd.getMonth() + 4);
  document.getElementById('sem-end-date').value = formatDate(defaultEnd);
  if (deleteSemesterBtn) deleteSemesterBtn.style.display = 'none';
  if (semesterModal) semesterModal.style.display = 'flex';
}

if (openAddSemesterBtn) openAddSemesterBtn.addEventListener('click', openNewSemesterModal);

if (editSemesterInfoBtn) {
  editSemesterInfoBtn.addEventListener('click', () => {
    const curSem = getCurrentSemester();
    if (!curSem) return;
    editingSemesterId = curSem.id;
    if (semesterModalTitle) semesterModalTitle.textContent = `編輯學期：${curSem.name}`;
    document.getElementById('sem-name').value = curSem.name;
    document.getElementById('sem-start-date').value = curSem.startDate;
    document.getElementById('sem-end-date').value = curSem.endDate;
    if (deleteSemesterBtn) deleteSemesterBtn.style.display = 'block';
    if (semesterModal) semesterModal.style.display = 'flex';
  });
}

if (closeSemesterModalBtn) {
  closeSemesterModalBtn.addEventListener('click', () => {
    if (semesterModal) semesterModal.style.display = 'none';
  });
}

if (saveSemesterBtn) {
  saveSemesterBtn.addEventListener('click', () => {
    const name = document.getElementById('sem-name').value.trim();
    const sDate = document.getElementById('sem-start-date').value;
    const eDate = document.getElementById('sem-end-date').value;

    if (!name || !sDate || !eDate) {
      alert('請填寫完整學期名稱與日期區間！');
      return;
    }

    if (editingSemesterId) {
      const sem = semesters.find((s) => s.id === editingSemesterId);
      if (sem) {
        sem.name = name;
        sem.startDate = sDate;
        sem.endDate = eDate;
      }
    } else {
      const newSem = {
        id: 'sem_' + Date.now(),
        name: name,
        startDate: sDate,
        endDate: eDate,
        isLinkedToWeek: false,
        courses: []
      };
      semesters.unshift(newSem);
      selectedSemesterId = newSem.id;
    }

    saveAllDataToFirebase();
    if (semesterModal) semesterModal.style.display = 'none';
    renderCourseView();
  });
}

if (deleteSemesterBtn) {
  deleteSemesterBtn.addEventListener('click', () => {
    if (!editingSemesterId) return;
    if (semesters.length <= 1) {
      alert('至少需保留一個學期方案！');
      return;
    }
    if (confirm('確定要刪除這個學期及其所有課程資料嗎？')) {
      semesters = semesters.filter((s) => s.id !== editingSemesterId);
      selectedSemesterId = semesters[0].id;
      saveAllDataToFirebase();
      if (semesterModal) semesterModal.style.display = 'none';
      renderCourseView();
    }
  });
}

function hexToRgbText(hex) {
  const clean = String(hex || '').replace('#', '');
  if (clean.length !== 6) return 'RGB(52, 214, 254)';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `RGB(${r}, ${g}, ${b})`;
}

function inferCourseCategoryByColor(hex) {
  const norm = String(hex || '').toLowerCase();
  const matched = COURSE_COLOR_PRESETS.find((p) => p.hex.toLowerCase() === norm);
  return matched ? matched.category : '';
}

function getDefaultColorForCategory(cat) {
  const preset = COURSE_COLOR_PRESETS.find((p) => p.category === cat);
  if (preset) return preset.hex;
  return EXTRA_CATEGORY_COLORS[cat] || '#34d6fe';
}

function updateCourseRgbLabel(hex) {
  const lbl = document.getElementById('c-color-rgb-label');
  if (lbl) lbl.textContent = hexToRgbText(hex);
}

let activeCoursePresetCategory = '系必修';
let isCourseCustomColorOpen = false;

function renderCourseColorPresets(activeHex, activeCat = '') {
  const container = document.getElementById('c-color-presets');
  const customRow = document.getElementById('c-custom-color-row');
  const colorInput = document.getElementById('c-color');
  const meaningInput = document.getElementById('c-custom-meaning');
  if (!container) return;

  const normHex = String(activeHex || '#34d6fe').toLowerCase();
  const matchedPreset = !isCourseCustomColorOpen
    ? COURSE_COLOR_PRESETS.find((p) => p.hex.toLowerCase() === normHex && (!activeCat || p.category === activeCat))
    : null;

  container.innerHTML = '';
  COURSE_COLOR_PRESETS.forEach((preset) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'course-color-chip';
    if (!isCourseCustomColorOpen && matchedPreset && matchedPreset.hex === preset.hex) {
      btn.classList.add('selected');
      activeCoursePresetCategory = preset.category;
    }
    btn.title = `${preset.label} RGB(${preset.rgb})`;
    btn.innerHTML = `
      <span class="course-color-swatch" style="background-color: ${preset.hex};"></span>
      <span>${preset.label}</span>
    `;
    btn.addEventListener('click', () => {
      isCourseCustomColorOpen = false;
      activeCoursePresetCategory = preset.category;
      if (colorInput) colorInput.value = preset.hex;
      if (meaningInput) meaningInput.value = '';
      updateCourseRgbLabel(preset.hex);
      renderCourseColorPresets(preset.hex, preset.category);
    });
    container.appendChild(btn);
  });

  const otherBtn = document.createElement('button');
  otherBtn.type = 'button';
  otherBtn.className = 'course-color-chip';
  const isCustomActive = isCourseCustomColorOpen || !matchedPreset;
  if (isCustomActive) {
    otherBtn.classList.add('selected');
    isCourseCustomColorOpen = true;
  }
  otherBtn.innerHTML = `
    <span class="course-color-swatch" style="background: conic-gradient(red, yellow, lime, aqua, blue, magenta, red);"></span>
    <span>🎨 自訂顏色</span>
  `;
  otherBtn.addEventListener('click', () => {
    if (isCourseCustomColorOpen) {
      // 若已展開再點一次，可收合並回到預設「系必修」
      isCourseCustomColorOpen = false;
      const fallback = COURSE_COLOR_PRESETS[0];
      activeCoursePresetCategory = fallback.category;
      if (colorInput) colorInput.value = fallback.hex;
      renderCourseColorPresets(fallback.hex, fallback.category);
    } else {
      isCourseCustomColorOpen = true;
      renderCourseColorPresets(colorInput ? colorInput.value : normHex, meaningInput ? meaningInput.value.trim() : activeCat);
      if (meaningInput) meaningInput.focus();
    }
  });
  container.appendChild(otherBtn);

  if (customRow) {
    customRow.classList.toggle('hidden', !isCourseCustomColorOpen);
  }
  updateCourseRgbLabel(normHex);
}

const cColorEl = document.getElementById('c-color');
if (cColorEl) {
  cColorEl.addEventListener('input', () => {
    isCourseCustomColorOpen = true;
    updateCourseRgbLabel(cColorEl.value);
    renderCourseColorPresets(cColorEl.value, document.getElementById('c-custom-meaning')?.value.trim() || '');
  });
}

function openCourseEditModal(course = null, dateStr = '') {
  editingCourseId = course ? course.id : null;
  selectedAttDateStr = dateStr;
  const curSem = getCurrentSemester();

  if (course) {
    if (courseModalTitle) courseModalTitle.textContent = `編輯課程：${course.name}`;
    document.getElementById('c-name').value = course.name;
    document.getElementById('c-location').value = course.location || '';
    document.getElementById('c-dayofweek').value = course.dayOfWeek;
    document.getElementById('c-start-time').value = course.startTime;
    document.getElementById('c-end-time').value = course.endTime;
    const courseColor = course.color || '#ffb6c1';
    const courseCat = course.category || inferCourseCategoryByColor(courseColor) || '系必修';
    const cCredits = document.getElementById('c-credits');
    const cGrade = document.getElementById('c-grade');
    const cMeaning = document.getElementById('c-custom-meaning');
    if (cCredits) cCredits.value = course.credits !== undefined && course.credits !== '' ? course.credits : 2;
    if (cGrade) cGrade.value = course.grade || '';
    const isPreset = COURSE_COLOR_PRESETS.some(
      (p) => p.hex.toLowerCase() === courseColor.toLowerCase() && p.category === courseCat
    );
    isCourseCustomColorOpen = !isPreset;
    activeCoursePresetCategory = courseCat;
    if (cMeaning) cMeaning.value = isPreset ? '' : courseCat;
    document.getElementById('c-color').value = courseColor;
    renderCourseColorPresets(courseColor, courseCat);

    if (deleteCourseBtn) deleteCourseBtn.style.display = 'block';

    if (dateStr && curSem) {
      if (attendanceSection) attendanceSection.style.display = 'block';
      const dateObj = new Date(dateStr);
      const key = `${curSem.id}_${course.id}_${dateStr}`;
      const currentAtt = courseAttendance[key] || '出席';
      if (attSectionTitle) attSectionTitle.textContent = `日期 ${formatSlashDate(dateObj)} 出缺席與考試狀態 (目前：${currentAtt})`;
      updateModalButtonStates(currentAtt);

      let dayTimeContainer = document.getElementById('day-time-override-container');
      if (!dayTimeContainer) {
        dayTimeContainer = document.createElement('div');
        dayTimeContainer.id = 'day-time-override-container';
        dayTimeContainer.style.marginTop = '12px';
        dayTimeContainer.style.paddingTop = '12px';
        dayTimeContainer.style.borderTop = '1px dashed #dadce0';
        attendanceSection.appendChild(dayTimeContainer);
      }

      const override = courseTimeOverrides[key];
      const curStart = override ? override.startTime : course.startTime;
      const curEnd = override ? override.endTime : course.endTime;

      dayTimeContainer.innerHTML = `
        <div class="status-sub-title">⏰ 當日專屬時間調整 (24小時制) (${formatSlashDate(dateObj)})</div>
        <div class="form-row" style="margin-top: 6px;">
          <input type="time" id="day-override-start" value="${curStart}" step="60">
          <span>至</span>
          <input type="time" id="day-override-end" value="${curEnd}" step="60">
          <button type="button" id="btn-save-day-time" class="btn-secondary" style="background-color: #1a73e8; color: white; padding: 4px 10px; border: none; border-radius: 4px;">儲存當日時間</button>
          ${override ? `<button type="button" id="btn-reset-day-time" class="btn-secondary" style="padding: 4px 8px;">重設預設</button>` : ''}
        </div>
      `;

      const btnSaveDayTime = document.getElementById('btn-save-day-time');
      if (btnSaveDayTime) {
        btnSaveDayTime.onclick = () => {
          const sTime = document.getElementById('day-override-start').value;
          const eTime = document.getElementById('day-override-end').value;
          if (sTime >= eTime) {
            alert('結束時間必須晚於開始時間！');
            return;
          }
          courseTimeOverrides[key] = { startTime: sTime, endTime: eTime };
          saveAllDataToFirebase();
          if (courseModal) courseModal.style.display = 'none';
          renderView();
        };
      }

      const btnResetDayTime = document.getElementById('btn-reset-day-time');
      if (btnResetDayTime) {
        btnResetDayTime.onclick = () => {
          delete courseTimeOverrides[key];
          saveAllDataToFirebase();
          if (courseModal) courseModal.style.display = 'none';
          renderView();
        };
      }
    } else {
      if (attendanceSection) attendanceSection.style.display = 'none';
    }

    if (masterCourseSection) masterCourseSection.style.display = 'none';
  } else {
    if (courseModalTitle) courseModalTitle.textContent = `新增課程至 ${curSem ? curSem.name : ''}`;
    document.getElementById('c-name').value = '';
    document.getElementById('c-location').value = '';
    document.getElementById('c-dayofweek').value = 1;
    document.getElementById('c-start-time').value = '13:20';
    document.getElementById('c-end-time').value = '16:20';
    const cCredits = document.getElementById('c-credits');
    const cGrade = document.getElementById('c-grade');
    const cMeaning = document.getElementById('c-custom-meaning');
    if (cCredits) cCredits.value = 3;
    if (cGrade) cGrade.value = '';
    if (cMeaning) cMeaning.value = '';
    isCourseCustomColorOpen = false;
    activeCoursePresetCategory = '系必修';
    document.getElementById('c-color').value = '#34d6fe';
    renderCourseColorPresets('#34d6fe', '系必修');

    if (deleteCourseBtn) deleteCourseBtn.style.display = 'none';
    if (attendanceSection) attendanceSection.style.display = 'none';
    if (masterCourseSection) masterCourseSection.style.display = 'block';
    renderCourseMasterList();
  }

  if (courseModal) courseModal.style.display = 'flex';
}

function updateModalButtonStates(currentStatus) {
  document.querySelectorAll('.att-status-btn').forEach((btn) => {
    if (btn.getAttribute('data-status') === currentStatus) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });
}

document.querySelectorAll('.att-status-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const curSem = getCurrentSemester();
    if (!editingCourseId || !selectedAttDateStr || !curSem) return;

    const clickedStatus = btn.getAttribute('data-status');
    const key = `${curSem.id}_${editingCourseId}_${selectedAttDateStr}`;
    const prevStatus = courseAttendance[key] || '出席';
    const course = (curSem.courses || []).find((c) => c.id === editingCourseId);

    let newStatus = clickedStatus;
    if (prevStatus === clickedStatus) {
      newStatus = '出席';
    }

    courseAttendance[key] = newStatus;

    if (course) {
      const midExamTitle = `${course.name} 期中考`;
      const finalExamTitle = `${course.name} 期末考`;

      tasks = tasks.filter(
        (t) => !(isTaskInDate(t, selectedAttDateStr) && (t.text === midExamTitle || t.text === finalExamTitle))
      );

      if (newStatus === '期中考' || newStatus === '期末考') {
        const timeOverride = courseTimeOverrides[key];
        const examStart = timeOverride ? timeOverride.startTime : course.startTime;
        const examEnd = timeOverride ? timeOverride.endTime : course.endTime;

        tasks.push({
          id: 'exam_' + Date.now(),
          text: `${course.name} ${newStatus}`,
          description: `課堂 ${newStatus} (${course.location || ''})`,
          startTime: examStart,
          endTime: examEnd,
          color: '#eb5757',
          important: true,
          completed: false,
          date: selectedAttDateStr,
          startDate: selectedAttDateStr,
          endDate: selectedAttDateStr,
          isCourseExam: true,
          courseId: course.id,
          semesterId: curSem.id
        });
      }
    }

    saveAllDataToFirebase();
    if (courseModal) courseModal.style.display = 'none';
    renderCourseView();
  });
});

if (openAddCourseBtn) openAddCourseBtn.addEventListener('click', () => openCourseEditModal(null, ''));
if (closeCourseModalBtn) closeCourseModalBtn.addEventListener('click', () => { if (courseModal) courseModal.style.display = 'none'; });

if (saveCourseBtn) {
  saveCourseBtn.addEventListener('click', () => {
    const curSem = getCurrentSemester();
    if (!curSem) return;

    const name = document.getElementById('c-name').value.trim();
    const loc = document.getElementById('c-location').value.trim();
    const dow = document.getElementById('c-dayofweek').value;
    const sTime = document.getElementById('c-start-time').value;
    const eTime = document.getElementById('c-end-time').value;
    const color = document.getElementById('c-color').value;
    const creditsRaw = document.getElementById('c-credits')?.value;
    const credits = creditsRaw !== undefined && creditsRaw !== '' ? Math.max(0, Number(creditsRaw)) : 0;
    const grade = document.getElementById('c-grade')?.value || '';
    const customMeaning = document.getElementById('c-custom-meaning')?.value.trim() || '';
    const category = isCourseCustomColorOpen
      ? (customMeaning || '其他')
      : (activeCoursePresetCategory || inferCourseCategoryByColor(color) || '系必修');

    if (!name) {
      alert('請輸入課程名稱！');
      return;
    }

    if (!curSem.courses) curSem.courses = [];

    if (editingCourseId) {
      const course = curSem.courses.find((c) => c.id === editingCourseId);
      if (course) {
        course.name = name;
        course.location = loc;
        course.dayOfWeek = Number(dow);
        course.startTime = sTime;
        course.endTime = eTime;
        course.color = color;
        course.credits = credits;
        course.grade = grade;
        course.category = category;
      }
    } else {
      curSem.courses.push({
        id: 'course_' + Date.now(),
        name: name,
        location: loc,
        dayOfWeek: Number(dow),
        startTime: sTime,
        endTime: eTime,
        color: color,
        credits: credits,
        grade: grade,
        category: category
      });
    }

    curSem.courses.sort((a, b) => (a.startTime || '00:00').localeCompare(b.startTime || '00:00'));

    saveAllDataToFirebase();
    if (courseModal) courseModal.style.display = 'none';
    renderCourseMasterList();
    renderCourseView();
  });
}

if (deleteCourseBtn) {
  deleteCourseBtn.addEventListener('click', () => {
    const curSem = getCurrentSemester();
    if (!editingCourseId || !curSem) return;

    if (confirm('確定要刪除這門課程嗎？')) {
      curSem.courses = curSem.courses.filter((c) => c.id !== editingCourseId);
      saveAllDataToFirebase();
      if (courseModal) courseModal.style.display = 'none';
      renderCourseView();
    }
  });
}

function renderCourseMasterList() {
  if (!courseMasterList) return;
  courseMasterList.innerHTML = '';
  const curSem = getCurrentSemester();
  if (!curSem) return;

  const masterCourses = [...(curSem.courses || [])].sort((a, b) => (a.startTime || '00:00').localeCompare(b.startTime || '00:00'));

  masterCourses.forEach((c) => {
    const li = document.createElement('li');
    li.className = 'modal-task-item';
    const dayNames = ['日', '一', '二', '三', '四', '五', '六'];
    const creditsText = c.credits !== undefined && c.credits !== '' ? ` · ${c.credits}學分` : '';
    const gradeText = c.grade ? ` · ${c.grade}` : '';
    const catText = c.category || inferCourseCategoryByColor(c.color);
    const catBadge = catText ? `[${catText}] ` : '';
    li.innerHTML = `
      <span class="task-color-dot" style="background-color: ${c.color}"></span>
      <span class="task-text">${escapeHtml(catBadge)}${escapeHtml(c.name)} (週${dayNames[c.dayOfWeek]} ${escapeHtml(c.startTime)}-${escapeHtml(c.endTime)}${escapeHtml(creditsText)}${escapeHtml(gradeText)})</span>
      <button class="delete-btn" style="padding: 2px 6px;">刪除</button>
    `;

    li.querySelector('.delete-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      curSem.courses = curSem.courses.filter((item) => item.id !== c.id);
      saveAllDataToFirebase();
      renderCourseMasterList();
      renderCourseView();
    });

    li.addEventListener('click', () => openCourseEditModal(c, ''));
    courseMasterList.appendChild(li);
  });
}

if (coursePrevWeekBtn) {
  coursePrevWeekBtn.addEventListener('click', () => {
    if (currentWeekOffset > 0) {
      currentWeekOffset--;
      renderCourseView();
    }
  });
}

if (courseNextWeekBtn) {
  courseNextWeekBtn.addEventListener('click', () => {
    const curSem = getCurrentSemester();
    const maxWeeks = calculateMaxWeeks(curSem);
    if (currentWeekOffset < maxWeeks - 1) {
      currentWeekOffset++;
      renderCourseView();
    }
  });
}

if (courseTodayBtn) {
  courseTodayBtn.addEventListener('click', () => {
    const curSem = getCurrentSemester();
    currentWeekOffset = calculateCurrentSemesterWeek(curSem);
    renderCourseView();
  });
}

if (viewCourseBtn) {
  viewCourseBtn.addEventListener('click', () => {
    currentMode = 'course';
    const curSem = getCurrentSemester();
    currentWeekOffset = calculateCurrentSemesterWeek(curSem);
    setActiveNavBtn(viewCourseBtn);
    renderView();
  });
}

function renderWeekView() {
  if (weekSwitchWeekBtn) weekSwitchWeekBtn.classList.toggle('active', weekViewSubMode === 'week');
  if (weekSwitchDayBtn) weekSwitchDayBtn.classList.toggle('active', weekViewSubMode === 'day');

  const weekBodyScroll = document.querySelector('#week-view .week-body-scroll');
  if (weekHeaderRow) {
    weekHeaderRow.classList.toggle('day-header-row', weekViewSubMode === 'day');
  }
  if (weekColumns) {
    weekColumns.classList.toggle('day-columns', weekViewSubMode === 'day');
  }
  if (weekBodyScroll) {
    weekBodyScroll.classList.toggle('day-body-scroll', weekViewSubMode === 'day');
  }

  const weekDays = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];
  const todayStr = formatDate(new Date());
  const weekDates = [];

  if (weekViewSubMode === 'week') {
    const startOfWeek = new Date(currentDate);
    startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);

    const sYear = startOfWeek.getFullYear();
    const sMonth = startOfWeek.getMonth() + 1;
    const eYear = endOfWeek.getFullYear();
    const eMonth = endOfWeek.getMonth() + 1;

    if (viewTitle) {
      if (sYear === eYear && sMonth === eMonth) {
        viewTitle.textContent = `${sYear}年 ${sMonth}月`;
      } else if (sYear === eYear) {
        viewTitle.textContent = `${sYear}年 ${sMonth}月 – ${eMonth}月`;
      } else {
        viewTitle.textContent = `${sYear}年${sMonth}月 – ${eYear}年${eMonth}月`;
      }
    }
    if (viewGuideText) viewGuideText.textContent = '此頁面自動整合主要任務與學期課表，提供週次 24 小時時間軸檢視。';

    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      const dateStr = formatDate(d);
      weekDates.push({ dateObj: d, dateStr: dateStr, dayIndex: i });
    }
  } else {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth() + 1;
    const dayDate = currentDate.getDate();
    const dayOfWeek = currentDate.getDay();
    const dateStr = formatDate(currentDate);

    if (viewTitle) viewTitle.textContent = `${year}年${month}月${dayDate}日 (${weekDays[dayOfWeek]})`;
    if (viewGuideText) viewGuideText.textContent = '此頁面自動整合主要任務與學期課表，提供單日 24 小時時間軸檢視。';

    weekDates.push({ dateObj: currentDate, dateStr: dateStr, dayIndex: dayOfWeek });
  }

  if (weekHeaderRow) weekHeaderRow.innerHTML = '<div class="time-corner">GMT+8</div>';

  weekDates.forEach(({ dateObj, dateStr, dayIndex }) => {
    const headerCell = document.createElement('div');
    headerCell.className = 'week-header-cell';

    const dayName = document.createElement('span');
    dayName.textContent = weekDays[dayIndex];

    const dayNum = document.createElement('span');
    dayNum.className = 'week-day-num';
    dayNum.textContent = dateObj.getDate();
    if (dateStr === todayStr) dayNum.classList.add('today-num');

    headerCell.appendChild(dayName);
    headerCell.appendChild(dayNum);

    if (weekViewSubMode === 'week') {
      headerCell.style.cursor = 'pointer';
      headerCell.title = '點擊切換至此日檢視';
      headerCell.addEventListener('click', () => {
        currentDate = new Date(`${dateStr}T00:00:00`);
        selectedDateStr = dateStr;
        weekViewSubMode = 'day';
        renderWeekView();
      });
    }

    if (weekHeaderRow) weekHeaderRow.appendChild(headerCell);
  });

  if (!weekColumns) return;
  weekColumns.innerHTML = '';
  weekDates.forEach(({ dateStr }) => {
    const col = document.createElement('div');
    col.className = 'week-column';

    for (let h = 0; h < 24; h++) {
      const hourGrid = document.createElement('div');
      hourGrid.className = 'hour-grid';
      col.appendChild(hourGrid);
    }

    const dayTasks = tasks.filter((t) => isTaskInDate(t, dateStr) && !t.isCourseExam);
    const dayPersonalTasks = personalTasks.filter((t) => isTaskInDate(t, dateStr));
    const dayCourseEvents = getActiveCourseEventsForDate(dateStr);
    const combinedWeekEvents = [...dayTasks, ...dayPersonalTasks, ...dayCourseEvents];

    const parsedTasks = combinedWeekEvents.map((task) => {
      const start = task.startTime || '09:00';
      const end = task.endTime || '10:00';
      const [sH, sM] = start.split(':').map(Number);
      const [eH, eM] = end.split(':').map(Number);
      const startMins = sH * 60 + sM;
      const endMins = eH * 60 + eM;
      return {
        ...task,
        startMins,
        endMins,
        duration: Math.max(endMins - startMins, 25)
      };
    });

    parsedTasks.sort((a, b) => a.startMins - b.startMins);

    parsedTasks.forEach((task) => {
      let overlapGroup = parsedTasks.filter(
        (other) => Math.max(task.startMins, other.startMins) < Math.min(task.endMins, other.endMins)
      );

      let groupIndex = overlapGroup.indexOf(task);
      let totalOverlaps = overlapGroup.length;

      const card = document.createElement('div');
      card.className = 'week-task-card';
      if (task.completed) card.classList.add('completed');

      const topPx = (task.startMins / 60) * 50;
      const heightPx = (task.duration / 60) * 50;

      card.style.top = `${topPx}px`;
      card.style.height = `${Math.max(heightPx, 36)}px`;

      if (totalOverlaps > 1) {
        const widthPercent = (weekViewSubMode === 'day' ? 92 : 85) / totalOverlaps;
        const leftPercent = groupIndex * ((weekViewSubMode === 'day' ? 88 : 75) / totalOverlaps);
        card.style.width = `${widthPercent}%`;
        card.style.left = `${leftPercent}%`;
        card.style.zIndex = groupIndex + 3;
      } else {
        card.style.left = weekViewSubMode === 'day' ? '4px' : '2px';
        card.style.right = weekViewSubMode === 'day' ? '4px' : '2px';
        card.style.zIndex = 2;
      }

      if (!task.completed && task.color) {
        card.style.backgroundColor = task.color;
        card.style.borderLeft = `4px solid ${task.color}`;
        card.style.color = '#ffffff';
      }

      const impText = task.important ? '❗ ' : '';
      card.innerHTML = `
        <div class="card-title">${impText}${task.text}</div>
        <div class="card-time">${task.startTime || '09:00'} - ${task.endTime || '10:00'}</div>
        ${(weekViewSubMode === 'day' && task.description) ? `<div class="card-desc" style="font-size: 0.78rem; opacity: 0.9; margin-top: 2px;">${task.description}</div>` : ''}
      `;

      if (!task.isCourse) {
        card.addEventListener('click', (e) => {
          e.stopPropagation();
          selectedDateStr = task.startDate || task.date;
          openModalForEdit(task);
        });
      } else {
        card.addEventListener('click', (e) => {
          e.stopPropagation();
          if (task.courseObj) {
            openCourseEditModal(task.courseObj, dateStr);
          }
        });
      }

      col.appendChild(card);
    });

    col.addEventListener('click', (e) => {
      if (e.target === col || e.target.classList.contains('hour-grid')) {
        selectedDateStr = dateStr;
        openModal();
      }
    });

    weekColumns.appendChild(col);
  });
}

function getCombinedSubtaskTasks() {
  const combined = [];
  tasks.forEach((mainTask) => {
    const overrideTask = subtaskPageTasks.find((st) => st.originalId === mainTask.id);
    if (overrideTask) {
      if (!overrideTask.isDeletedInSubtaskView) combined.push(overrideTask);
    } else {
      combined.push({ ...mainTask, isSyncedFromMain: true });
    }
  });

  subtaskPageTasks.forEach((st) => {
    if (!st.originalId && !combined.some((c) => c.id === st.id)) {
      combined.push(st);
    }
  });

  return combined;
}

function renderSubtaskView() {
  if (subtaskSwitchMonthBtn) subtaskSwitchMonthBtn.classList.toggle('active', subtaskViewSubMode === 'month');
  if (subtaskSwitchWeekBtn) subtaskSwitchWeekBtn.classList.toggle('active', subtaskViewSubMode === 'week');
  if (subtaskSwitchDayBtn) subtaskSwitchDayBtn.classList.toggle('active', subtaskViewSubMode === 'day');

  if (subtaskSubviewMonthContainer) {
    subtaskSubviewMonthContainer.classList.toggle('hidden', subtaskViewSubMode !== 'month');
  }
  if (subtaskSubviewTimelineContainer) {
    subtaskSubviewTimelineContainer.classList.toggle('hidden', subtaskViewSubMode === 'month');
  }

  if (subtaskViewSubMode === 'month') {
    renderSubtaskCalendar();
  } else {
    renderSubtaskTimelineGrid();
    renderSubtaskTimeline();
  }
}

function renderSubtaskTimelineGrid() {
  if (!subtaskWeekHeaderRow || !subtaskWeekColumns) return;

  const isDay = subtaskViewSubMode === 'day';
  subtaskWeekHeaderRow.classList.toggle('day-header-row', isDay);
  subtaskWeekColumns.classList.toggle('day-columns', isDay);
  if (subtaskWeekBodyScroll) {
    subtaskWeekBodyScroll.classList.toggle('day-body-scroll', isDay);
  }

  const weekDays = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];
  const todayStr = formatDate(new Date());
  const displayDates = [];

  if (!isDay) {
    const startOfWeek = new Date(currentDate);
    startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);

    const sYear = startOfWeek.getFullYear();
    const sMonth = startOfWeek.getMonth() + 1;
    const eYear = endOfWeek.getFullYear();
    const eMonth = endOfWeek.getMonth() + 1;

    if (viewTitle) {
      if (sYear === eYear && sMonth === eMonth) {
        viewTitle.textContent = `任務細項安排 - ${sYear}年 ${sMonth}月`;
      } else if (sYear === eYear) {
        viewTitle.textContent = `任務細項安排 - ${sYear}年 ${sMonth}月 – ${eMonth}月`;
      } else {
        viewTitle.textContent = `任務細項安排 - ${sYear}年${sMonth}月 – ${eYear}年${eMonth}月`;
      }
    }

    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      displayDates.push({ dateObj: d, dateStr: formatDate(d), dayIndex: i });
    }
  } else {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth() + 1;
    const dayDate = currentDate.getDate();
    const dayOfWeek = currentDate.getDay();
    const dateStr = formatDate(currentDate);

    if (viewTitle) {
      viewTitle.textContent = `任務細項安排 - ${year}年${month}月${dayDate}日 (${weekDays[dayOfWeek]})`;
    }
    displayDates.push({ dateObj: currentDate, dateStr, dayIndex: dayOfWeek });
  }

  subtaskWeekHeaderRow.innerHTML = '<div class="time-corner">GMT+8</div>';
  displayDates.forEach(({ dateObj, dateStr, dayIndex }) => {
    const headerCell = document.createElement('div');
    headerCell.className = 'week-header-cell';

    const dayName = document.createElement('span');
    dayName.textContent = weekDays[dayIndex];

    const dayNum = document.createElement('span');
    dayNum.className = 'week-day-num';
    dayNum.textContent = dateObj.getDate();
    if (dateStr === todayStr) dayNum.classList.add('today-num');

    headerCell.appendChild(dayName);
    headerCell.appendChild(dayNum);

    if (!isDay) {
      headerCell.style.cursor = 'pointer';
      headerCell.title = '點擊切換至此日檢視';
      headerCell.addEventListener('click', () => {
        currentDate = new Date(`${dateStr}T00:00:00`);
        selectedDateStr = dateStr;
        if (subtaskDateInput) subtaskDateInput.value = dateStr;
        subtaskViewSubMode = 'day';
        renderSubtaskView();
      });
    }

    subtaskWeekHeaderRow.appendChild(headerCell);
  });

  subtaskWeekColumns.innerHTML = '';
  const allSubtaskViewTasks = getCombinedSubtaskTasks();

  displayDates.forEach(({ dateStr }) => {
    const col = document.createElement('div');
    col.className = 'week-column';

    for (let h = 0; h < 24; h++) {
      const hourGrid = document.createElement('div');
      hourGrid.className = 'hour-grid';
      col.appendChild(hourGrid);
    }

    const daySubtasks = allSubtaskViewTasks.filter((t) => isTaskInDate(t, dateStr));
    const parsedTasks = daySubtasks.map((task) => {
      const start = task.startTime || '09:00';
      const end = task.endTime || '10:00';
      const [sH, sM] = start.split(':').map(Number);
      const [eH, eM] = end.split(':').map(Number);
      const startMins = sH * 60 + sM;
      const endMins = eH * 60 + eM;
      return {
        ...task,
        startMins,
        endMins,
        duration: Math.max(endMins - startMins, 25)
      };
    });

    parsedTasks.sort((a, b) => a.startMins - b.startMins);

    parsedTasks.forEach((task) => {
      const overlapGroup = parsedTasks.filter(
        (other) => Math.max(task.startMins, other.startMins) < Math.min(task.endMins, other.endMins)
      );
      const groupIndex = overlapGroup.indexOf(task);
      const totalOverlaps = overlapGroup.length;

      const card = document.createElement('div');
      card.className = 'week-task-card';
      if (task.completed) card.classList.add('completed');

      const topPx = (task.startMins / 60) * 50;
      const heightPx = (task.duration / 60) * 50;
      card.style.top = `${topPx}px`;
      card.style.height = `${Math.max(heightPx, 36)}px`;

      if (totalOverlaps > 1) {
        const widthPercent = (isDay ? 92 : 85) / totalOverlaps;
        const leftPercent = groupIndex * ((isDay ? 88 : 75) / totalOverlaps);
        card.style.width = `${widthPercent}%`;
        card.style.left = `${leftPercent}%`;
        card.style.zIndex = groupIndex + 3;
      } else {
        card.style.left = isDay ? '4px' : '2px';
        card.style.right = isDay ? '4px' : '2px';
        card.style.zIndex = 2;
      }

      const cardColor = task.isSubtask ? (task.color || '#27ae60') : (task.color || '#1a73e8');
      if (!task.completed) {
        card.style.backgroundColor = cardColor;
        card.style.borderLeft = `4px solid ${cardColor}`;
        card.style.color = '#ffffff';
      }

      card.innerHTML = `
        <div class="card-title">${escapeHtml(task.text)}</div>
        <div class="card-time">${escapeHtml(task.startTime || '09:00')} - ${escapeHtml(task.endTime || '10:00')}</div>
        ${(isDay && task.description) ? `<div class="card-desc" style="font-size: 0.78rem; opacity: 0.9; margin-top: 2px;">${escapeHtml(task.description)}</div>` : ''}
      `;

      card.addEventListener('click', (e) => {
        e.stopPropagation();
        openSubtaskEditModal(task);
      });

      col.appendChild(card);
    });

    col.addEventListener('click', (e) => {
      if (e.target === col || e.target.classList.contains('hour-grid')) {
        if (subtaskDateInput) subtaskDateInput.value = dateStr;
        if (e.target.classList.contains('hour-grid')) {
          const rect = col.getBoundingClientRect();
          const offsetY = e.clientY - rect.top;
          const clickedHour = Math.min(Math.max(Math.floor(offsetY / 50), 0), 23);
          const nextHour = Math.min(clickedHour + 1, 23);
          if (subtaskStartTime) subtaskStartTime.value = `${String(clickedHour).padStart(2, '0')}:00`;
          if (subtaskEndTime) {
            subtaskEndTime.value = clickedHour === 23 ? '23:59' : `${String(nextHour).padStart(2, '0')}:00`;
          }
        }
        renderSubtaskTimeline();
      }
    });

    subtaskWeekColumns.appendChild(col);
  });
}

function renderSubtaskCalendar() {
  if (!subtaskCalendarDays) return;
  subtaskCalendarDays.innerHTML = '';
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  if (viewTitle) viewTitle.textContent = `任務細項安排 - ${year}年 ${month + 1}月`;

  const todayStr = formatDate(new Date());
  const allSubtaskViewTasks = getCombinedSubtaskTasks();
  const calendarGridDays = getMonthCalendarDays(year, month);

  calendarGridDays.forEach(({ dateStr, displayLabel, isCurrentMonth }) => {
    const dayCell = document.createElement('div');
    dayCell.className = isCurrentMonth ? 'day-cell' : 'day-cell other-month';

    const headerDiv = document.createElement('div');
    headerDiv.className = 'cell-header';

    const dayNumSpan = document.createElement('span');
    dayNumSpan.className = 'day-number';
    dayNumSpan.textContent = displayLabel;
    if (dateStr === todayStr) dayNumSpan.classList.add('today-num');

    headerDiv.appendChild(dayNumSpan);
    dayCell.appendChild(headerDiv);

    const tasksContainer = document.createElement('div');
    tasksContainer.className = 'cell-tasks';

    let cellTasks = allSubtaskViewTasks.filter((t) => isTaskInDate(t, dateStr));
    cellTasks = sortTasksByChronologicalOrder(cellTasks);

    cellTasks.forEach((task) => {
      const taskBadge = document.createElement('div');
      if (task.isSubtask) {
        taskBadge.className = 'subtask-badge';
      } else {
        taskBadge.className = 'task-badge';
        if (!task.completed && task.color) {
          taskBadge.style.backgroundColor = task.color + '22';
          taskBadge.style.color = task.color;
          taskBadge.style.borderLeft = `3px solid ${task.color}`;
        }
      }

      if (task.completed) taskBadge.classList.add('completed');

      taskBadge.innerHTML = '';
      if (task.startTime) {
        const timeSpan = document.createElement('span');
        timeSpan.className = 'subtask-cal-time';
        timeSpan.textContent = `${task.startTime} `;
        taskBadge.appendChild(timeSpan);
      }
      const titleSpan = document.createElement('span');
      titleSpan.className = 'subtask-cal-title';
      titleSpan.textContent = task.text || '';
      taskBadge.appendChild(titleSpan);

      taskBadge.style.cursor = 'pointer';
      taskBadge.title = '點擊修改細項任務';
      taskBadge.addEventListener('click', (e) => {
        e.stopPropagation();
        openSubtaskEditModal(task);
      });
      tasksContainer.appendChild(taskBadge);
    });

    dayCell.appendChild(tasksContainer);

    dayCell.addEventListener('click', () => {
      if (subtaskDateInput) subtaskDateInput.value = dateStr;
      renderSubtaskTimeline();
    });

    subtaskCalendarDays.appendChild(dayCell);
  });

  renderSubtaskTimeline();
}

function openSubtaskEditModal(task) {
  editingSubtaskTarget = task;
  if (subtaskEditDate) subtaskEditDate.value = task.startDate || task.date || selectedDateStr;
  if (subtaskEditStartTime) subtaskEditStartTime.value = task.startTime || '09:00';
  if (subtaskEditEndTime) subtaskEditEndTime.value = task.endTime || '10:00';
  if (subtaskEditTaskInput) subtaskEditTaskInput.value = task.text || '';
  if (subtaskEditDescInput) subtaskEditDescInput.value = task.description || '';
  if (subtaskEditModal) subtaskEditModal.style.display = 'flex';
}

function closeSubtaskEditModal() {
  if (subtaskEditModal) subtaskEditModal.style.display = 'none';
  editingSubtaskTarget = null;
}

function saveSubtaskEdit() {
  if (!editingSubtaskTarget) return;
  const newText = subtaskEditTaskInput.value.trim();
  const newDate = subtaskEditDate.value;
  const newStart = subtaskEditStartTime.value;
  const newEnd = subtaskEditEndTime.value;
  const newDesc = subtaskEditDescInput.value.trim();

  if (!newText) {
    alert('請輸入細項任務名稱！');
    return;
  }
  if (!newDate) {
    alert('請選擇執行日期！');
    return;
  }
  if (newStart >= newEnd) {
    alert('結束時間必須晚於開始時間！');
    return;
  }

  const changes = {
    text: newText,
    date: newDate,
    startDate: newDate,
    endDate: newDate,
    startTime: newStart,
    endTime: newEnd,
    description: newDesc
  };

  const idx = subtaskPageTasks.findIndex((t) => t.id === editingSubtaskTarget.id);
  if (idx !== -1) {
    subtaskPageTasks[idx] = { ...subtaskPageTasks[idx], ...changes };
  } else {
    updateOrAddSubtaskPageOverride(editingSubtaskTarget, changes);
  }

  saveAllDataToFirebase();
  closeSubtaskEditModal();

  if (subtaskDateInput) subtaskDateInput.value = newDate;
  renderSubtaskView();
}

function renderSubtaskTimeline() {
  if (!subtaskTimelineList) return;
  subtaskTimelineList.innerHTML = '';
  const selDate = (subtaskDateInput && subtaskDateInput.value) ? subtaskDateInput.value : formatDate(new Date());

  const allSubtasks = getCombinedSubtaskTasks();
  let daySubtasks = allSubtasks.filter((t) => isTaskInDate(t, selDate));
  daySubtasks = sortTasksByChronologicalOrder(daySubtasks);

  if (daySubtasks.length === 0) {
    subtaskTimelineList.innerHTML = '<div class="empty-msg">該日期尚無細項任務安排！</div>';
    return;
  }

  daySubtasks.forEach((task) => {
    const row = document.createElement('div');
    row.className = 'timeline-row';
    if (task.completed) row.classList.add('completed');

    const left = document.createElement('div');
    left.className = 'timeline-time-col';
    left.textContent = `${task.startTime || '09:00'}-${task.endTime || '10:00'}`;

    const body = document.createElement('div');
    body.className = 'timeline-body-col';
    body.title = '點擊修改細項任務';

    const textDiv = document.createElement('div');
    textDiv.className = 'timeline-text';
    textDiv.textContent = task.text;

    body.appendChild(textDiv);

    if (task.description) {
      const descDiv = document.createElement('div');
      descDiv.className = 'timeline-desc';
      descDiv.textContent = task.description;
      body.appendChild(descDiv);
    }

    body.addEventListener('click', () => {
      openSubtaskEditModal(task);
    });

    const actions = document.createElement('div');
    actions.className = 'timeline-actions';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.completed;
    checkbox.addEventListener('change', () => {
      updateOrAddSubtaskPageOverride(task, { completed: checkbox.checked });
      renderSubtaskView();
    });

    const editBtn = document.createElement('button');
    editBtn.className = 'btn-reschedule btn-subtask-action';
    editBtn.style.padding = '2px 8px';
    editBtn.textContent = '編輯';
    editBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openSubtaskEditModal(task);
    });

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.style.padding = '2px 8px';
    deleteBtn.textContent = '刪除';
    deleteBtn.addEventListener('click', () => {
      if (task.originalId) {
        updateOrAddSubtaskPageOverride(task, { isDeletedInSubtaskView: true });
      } else {
        subtaskPageTasks = subtaskPageTasks.filter((t) => t.id !== task.id);
        saveAllDataToFirebase();
      }
      renderSubtaskView();
    });

    actions.appendChild(checkbox);
    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    row.appendChild(left);
    row.appendChild(body);
    row.appendChild(actions);

    subtaskTimelineList.appendChild(row);
  });
}

function updateOrAddSubtaskPageOverride(task, changes) {
  let existingIndex = subtaskPageTasks.findIndex((st) => st.id === task.id || (task.originalId && st.originalId === task.originalId));

  if (existingIndex !== -1) {
    subtaskPageTasks[existingIndex] = { ...subtaskPageTasks[existingIndex], ...changes };
  } else {
    const override = {
      ...task,
      originalId: task.id,
      id: 'st_override_' + Date.now(),
      ...changes
    };
    subtaskPageTasks.push(override);
  }
  saveAllDataToFirebase();
}

if (subtaskAddBtn) {
  subtaskAddBtn.addEventListener('click', () => {
    const text = subtaskTaskInput.value.trim();
    const desc = subtaskDescInput.value.trim();
    const dateVal = subtaskDateInput.value;
    const startVal = subtaskStartTime.value;
    const endVal = subtaskEndTime.value;

    if (!text) {
      alert('請輸入細項任務內容！');
      return;
    }

    subtaskPageTasks.push({
      id: 'sub_' + Date.now(),
      text: text,
      description: desc,
      startTime: startVal,
      endTime: endVal,
      color: '#27ae60',
      date: dateVal,
      startDate: dateVal,
      endDate: dateVal,
      completed: false,
      isSubtask: true
    });

    saveAllDataToFirebase();
    subtaskTaskInput.value = '';
    subtaskDescInput.value = '';
    renderSubtaskView();
  });
}

if (subtaskDateInput) {
  subtaskDateInput.addEventListener('change', () => {
    if (subtaskViewSubMode === 'day' || subtaskViewSubMode === 'week') {
      if (subtaskDateInput.value) {
        currentDate = new Date(`${subtaskDateInput.value}T00:00:00`);
      }
      renderSubtaskView();
    } else {
      renderSubtaskTimeline();
    }
  });
}

function renderMatrixView() {
  if (!q1List || !q2List || !q3List || !q4List) return;
  q1List.innerHTML = '';
  q2List.innerHTML = '';
  q3List.innerHTML = '';
  q4List.innerHTML = '';

  let activeTasks = tasks.filter((t) => !t.completed && !t.isCourseExam);
  activeTasks = sortTasksByChronologicalOrder(activeTasks);

  activeTasks.forEach((task) => {
    const targetDate = task.startDate || task.date;
    const urgent = isTaskUrgent(targetDate);
    const important = !!task.important;

    const card = document.createElement('div');
    card.className = 'matrix-item';
    if (task.color) card.style.borderLeft = `4px solid ${task.color}`;

    const dateObj = new Date(targetDate);
    const taskLinks = getTaskLinks(task);
    card.innerHTML = `
      <div class="matrix-item-title">${escapeHtml(task.text)}</div>
      <div class="matrix-item-date">📅 ${formatSlashDate(dateObj)} [${task.startTime || '09:00'} - ${task.endTime || '10:00'}]</div>
      ${task.description ? `<div class="task-desc-preview">📝 ${escapeHtml(task.description)}</div>` : ''}
    `;

    if (taskLinks.length > 0) {
      const linksRow = document.createElement('div');
      linksRow.className = 'modal-task-links-row';
      linksRow.style.marginTop = '4px';
      taskLinks.forEach((rawUrl) => {
        const safeUrl = normalizeTaskUrl(rawUrl);
        if (!safeUrl) return;
        const linkA = document.createElement('a');
        linkA.className = 'modal-task-link-chip';
        linkA.href = safeUrl;
        linkA.target = '_blank';
        linkA.rel = 'noopener noreferrer';
        linkA.textContent = `🔗 ${rawUrl}`;
        linkA.title = `另開分頁前往：${safeUrl}`;
        linkA.addEventListener('click', (e) => e.stopPropagation());
        linksRow.appendChild(linkA);
      });
      if (linksRow.childElementCount > 0) card.appendChild(linksRow);
    }

    card.addEventListener('click', () => {
      selectedDateStr = targetDate;
      openModalForEdit(task);
    });

    if (important && urgent) q1List.appendChild(card);
    else if (important && !urgent) q2List.appendChild(card);
    else if (!important && !urgent) q3List.appendChild(card);
    else if (!important && urgent) q4List.appendChild(card);
  });
}

function renderOverdueView() {
  if (!overdueList) return;
  overdueList.innerHTML = '';
  const now = new Date();
  const todayStr = formatDate(now);
  const currentTimeStr = now.toTimeString().slice(0, 5); // "HH:MM"

  let overdueTasks = tasks.filter((t) => {
    if (t.completed) return false;
    const taskEndDate = t.endDate || t.startDate || t.date;
    if (!taskEndDate) return false;
    if (taskEndDate < todayStr) return true;  // past day -> overdue
    if (taskEndDate === todayStr) {
      // same day: check if end time has passed
      const taskEndTime = t.endTime || '23:59';
      return taskEndTime <= currentTimeStr;
    }
    return false;
  });
  overdueTasks = sortTasksByChronologicalOrder(overdueTasks);

  if (overdueTasks.length === 0) {
    overdueList.innerHTML = '<div class="empty-msg" style="font-size: 1rem; color: #3c4043; padding: 24px 0;">🎉 目前沒有逾期的未完成事項。</div>';
    return;
  }

  overdueTasks.forEach((task) => {
    const card = document.createElement('div');
    card.className = 'overdue-item';
    if (task.color) card.style.borderLeft = `5px solid ${task.color}`;

    const leftSection = document.createElement('div');
    leftSection.className = 'overdue-left';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'overdue-checkbox';
    checkbox.addEventListener('change', () => {
      task.completed = checkbox.checked;
      saveAllDataToFirebase();
      renderOverdueView();
    });

    const infoDiv = document.createElement('div');
    infoDiv.className = 'overdue-info';

    const titleSpan = document.createElement('span');
    titleSpan.className = 'overdue-title';
    titleSpan.textContent = `${task.important ? '❗ ' : ''}${task.text}`;

    const dateObj = new Date(task.endDate || task.startDate || task.date);
    const oldDateSpan = document.createElement('span');
    oldDateSpan.className = 'overdue-old-date';
    oldDateSpan.textContent = `原定日期：${formatSlashDate(dateObj)} (${task.startTime || '09:00'} - ${task.endTime || '10:00'})`;

    infoDiv.appendChild(titleSpan);
    infoDiv.appendChild(oldDateSpan);

    if (task.description) {
      const descSpan = document.createElement('span');
      descSpan.className = 'task-desc-preview';
      descSpan.textContent = `📝 ${task.description}`;
      infoDiv.appendChild(descSpan);
    }

    const overdueLinks = getTaskLinks(task);
    if (overdueLinks.length > 0) {
      const linksRow = document.createElement('div');
      linksRow.className = 'modal-task-links-row';
      overdueLinks.forEach((rawUrl) => {
        const safeUrl = normalizeTaskUrl(rawUrl);
        if (!safeUrl) return;
        const linkA = document.createElement('a');
        linkA.className = 'modal-task-link-chip';
        linkA.href = safeUrl;
        linkA.target = '_blank';
        linkA.rel = 'noopener noreferrer';
        linkA.textContent = `🔗 ${rawUrl}`;
        linkA.title = `另開分頁前往：${safeUrl}`;
        linksRow.appendChild(linkA);
      });
      if (linksRow.childElementCount > 0) infoDiv.appendChild(linksRow);
    }

    leftSection.appendChild(checkbox);
    leftSection.appendChild(infoDiv);

    const rightSection = document.createElement('div');
    rightSection.className = 'overdue-right';

    const rescheduleBtn = document.createElement('button');
    rescheduleBtn.className = 'btn-reschedule';
    rescheduleBtn.textContent = '重新安排 (改期)';
    rescheduleBtn.addEventListener('click', () => {
      selectedDateStr = todayStr;
      openModalForEdit(task);
    });

    rightSection.appendChild(rescheduleBtn);
    card.appendChild(leftSection);
    card.appendChild(rightSection);

    overdueList.appendChild(card);
  });
}

function normalizeTaskUrl(rawUrl) {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
    return /^mailto:/i.test(trimmed) ? trimmed : '';
  }
  return `https://${trimmed}`;
}

function getTaskLinks(task) {
  if (!task) return [];
  if (Array.isArray(task.links) && task.links.length > 0) {
    return task.links.map((u) => (u || '').trim()).filter(Boolean);
  }
  if (task.link && typeof task.link === 'string' && task.link.trim()) {
    return [task.link.trim()];
  }
  return [];
}

function createTaskLinkInputRow(initialUrl = '', shouldFocus = false) {
  if (!taskLinksList) return;
  const row = document.createElement('div');
  row.className = 'task-link-input-row';

  const line = document.createElement('div');
  line.className = 'task-link-input-line';

  const input = document.createElement('input');
  input.type = 'url';
  input.className = 'task-link-field';
  input.placeholder = 'https://...';
  input.autocomplete = 'off';
  input.value = initialUrl || '';

  const removeBtn = document.createElement('button');
  removeBtn.type = 'button';
  removeBtn.className = 'btn-remove-link-field';
  removeBtn.title = '移除此連結';
  removeBtn.textContent = '✕';
  removeBtn.addEventListener('click', () => {
    row.remove();
  });

  const jumpLink = document.createElement('a');
  jumpLink.className = 'task-link-jump-link';
  jumpLink.target = '_blank';
  jumpLink.rel = 'noopener noreferrer';

  const syncJumpLink = () => {
    const rawVal = input.value.trim();
    const safeUrl = normalizeTaskUrl(rawVal);
    if (safeUrl) {
      jumpLink.href = safeUrl;
      jumpLink.textContent = `🔗 ${rawVal}`;
      jumpLink.title = `另開分頁前往：${safeUrl}`;
      jumpLink.classList.remove('hidden');
    } else {
      jumpLink.removeAttribute('href');
      jumpLink.textContent = '';
      jumpLink.classList.add('hidden');
    }
  };

  input.addEventListener('input', syncJumpLink);
  syncJumpLink();

  line.appendChild(input);
  line.appendChild(removeBtn);
  row.appendChild(line);
  row.appendChild(jumpLink);
  taskLinksList.appendChild(row);

  if (shouldFocus) {
    input.focus();
  }
}

function renderTaskLinksEditor(urls = []) {
  if (!taskLinksList) return;
  taskLinksList.innerHTML = '';
  (urls || []).forEach((url) => {
    createTaskLinkInputRow(url, false);
  });
}

function getLinksFromEditor() {
  if (!taskLinksList) return [];
  return Array.from(taskLinksList.querySelectorAll('.task-link-field'))
    .map((inp) => inp.value.trim())
    .filter(Boolean);
}

if (btnAddLinkField) {
  btnAddLinkField.addEventListener('click', () => {
    createTaskLinkInputRow('', true);
  });
}

function openModal() {
  editingTaskId = null;
  pendingRepeatConfig = null;
  const dateObj = new Date(selectedDateStr);
  if (modalDateTitle) modalDateTitle.textContent = `${formatSlashDate(dateObj)} 行程管理`;
  if (modalTaskStartDate) modalTaskStartDate.value = selectedDateStr;
  if (modalTaskEndDate) modalTaskEndDate.value = selectedDateStr;
  if (startTimeInput) startTimeInput.value = '09:00';
  if (endTimeInput) endTimeInput.value = '10:00';
  if (taskInput) taskInput.value = '';
  if (taskDescInput) taskDescInput.value = '';
  if (taskLocationInput) taskLocationInput.value = '';
  renderTaskLinksEditor([]);
  if (importantCheckbox) importantCheckbox.checked = false;
  // Q4: Hide important checkbox for personal tasks
  const importantRow = importantCheckbox ? importantCheckbox.closest('.form-row') : null;
  if (importantRow) importantRow.style.display = currentMode === 'personal' ? 'none' : '';
  if (addBtn) addBtn.textContent = '新增行程';
  updateRepeatSummaryUI();
  const scopeRow = document.getElementById('repeat-edit-scope-row');
  if (scopeRow) scopeRow.style.display = 'none';

  selectedColorHex = '#2563eb';
  initPresetColorPalette();

  renderModalTasks();
  if (taskModal) taskModal.style.display = 'flex';
}

function openModalForEdit(task) {
  editingTaskId = task.id;
  selectedDateStr = task.startDate || task.date;
  if (modalDateTitle) modalDateTitle.textContent = `編輯行程：${task.text}`;
  if (modalTaskStartDate) modalTaskStartDate.value = task.startDate || task.date;
  if (modalTaskEndDate) modalTaskEndDate.value = task.endDate || task.startDate || task.date;
  if (startTimeInput) startTimeInput.value = task.startTime || '09:00';
  if (endTimeInput) endTimeInput.value = task.endTime || '10:00';
  if (taskInput) taskInput.value = task.text;
  if (taskDescInput) taskDescInput.value = task.description || '';
  if (taskLocationInput) taskLocationInput.value = task.location || '';
  renderTaskLinksEditor(getTaskLinks(task));
  if (importantCheckbox) importantCheckbox.checked = !!task.important;
  // Q4: Hide important checkbox for personal tasks
  const importantRowEdit = importantCheckbox ? importantCheckbox.closest('.form-row') : null;
  if (importantRowEdit) importantRowEdit.style.display = currentMode === 'personal' ? 'none' : '';

  selectedColorHex = task.color || '#2563eb';
  initPresetColorPalette();

  if (addBtn) addBtn.textContent = '儲存修改';

  const targetList = currentMode === 'personal' ? personalTasks : tasks;
  const isRecurring = !!(task.seriesId || task.repeatConfig);
  if (isRecurring) {
    const parentTask = targetList.find(t => t.id === (task.seriesId || task.id) && t.repeatConfig);
    pendingRepeatConfig = parentTask ? { ...parentTask.repeatConfig } : (task.repeatConfig ? { ...task.repeatConfig } : null);
  } else {
    pendingRepeatConfig = task.repeatConfig ? { ...task.repeatConfig } : null;
  }
  updateRepeatSummaryUI();

  const scopeRow = document.getElementById('repeat-edit-scope-row');
  if (scopeRow) {
    scopeRow.style.display = isRecurring ? 'flex' : 'none';
    const thisRadio = scopeRow.querySelector('input[value="this"]');
    if (thisRadio) thisRadio.checked = true;
  }

  renderModalTasks();
  if (taskModal) taskModal.style.display = 'flex';
}

function closeModal() {
  if (taskModal) taskModal.style.display = 'none';
  editingTaskId = null;
  renderView();
}

function openDeleteScopeModal(task) {
  deletingTargetTask = task;
  if (deleteScopeModal) deleteScopeModal.style.display = 'flex';
}

function closeDeleteScopeModal() {
  if (deleteScopeModal) deleteScopeModal.style.display = 'none';
  deletingTargetTask = null;
}

if (closeDeleteScopeModalBtn) closeDeleteScopeModalBtn.addEventListener('click', closeDeleteScopeModal);
if (cancelDeleteScopeBtn) cancelDeleteScopeBtn.addEventListener('click', closeDeleteScopeModal);

if (confirmDeleteScopeBtn) {
  confirmDeleteScopeBtn.addEventListener('click', () => {
    if (!deletingTargetTask) return;
    const scopeVal = document.querySelector('input[name="repeat-delete-scope"]:checked')?.value || 'this';
    const seriesId = deletingTargetTask.seriesId || deletingTargetTask.id;

    if (currentMode === 'personal') {
      if (scopeVal === 'this') {
        personalTasks = personalTasks.filter((t) => t.id !== deletingTargetTask.id);
      } else if (scopeVal === 'this_and_after') {
        const thisDate = deletingTargetTask.startDate || deletingTargetTask.date;
        personalTasks = personalTasks.filter((t) => !(((t.seriesId === seriesId) || t.id === seriesId) && (t.startDate || t.date) >= thisDate));
      } else if (scopeVal === 'all') {
        personalTasks = personalTasks.filter((t) => t.id !== seriesId && t.seriesId !== seriesId);
      }
    } else {
      if (scopeVal === 'this') {
        tasks = tasks.filter((t) => t.id !== deletingTargetTask.id);
      } else if (scopeVal === 'this_and_after') {
        const thisDate = deletingTargetTask.startDate || deletingTargetTask.date;
        tasks = tasks.filter((t) => !(((t.seriesId === seriesId) || t.id === seriesId) && (t.startDate || t.date) >= thisDate));
      } else if (scopeVal === 'all') {
        tasks = tasks.filter((t) => t.id !== seriesId && t.seriesId !== seriesId);
      }
    }

    saveAllDataToFirebase();
    closeDeleteScopeModal();
    renderModalTasks();
    renderView();
  });
}

function renderModalTasks() {
  if (!modalTaskList) return;
  modalTaskList.innerHTML = '';

  const isPersonal = currentMode === 'personal';
  const targetList = isPersonal ? personalTasks : tasks;

  let filteredTasks = targetList.filter((t) => isTaskInDate(t, selectedDateStr));
  filteredTasks = sortTasksByChronologicalOrder(filteredTasks);

  if (filteredTasks.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty-msg';
    empty.textContent = '本日尚無行程';
    modalTaskList.appendChild(empty);
    return;
  }

  filteredTasks.forEach((task) => {
    const li = document.createElement('li');
    li.className = 'modal-task-item';

    const isRecurring = !!(task.seriesId || task.repeatConfig);
    const mainCol = document.createElement('div');
    mainCol.className = 'modal-task-main';

    const span = document.createElement('span');
    span.className = 'task-text';
    if (!isPersonal && task.completed) span.classList.add('completed');

    if (!isPersonal) {
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = !!task.completed;
      checkbox.title = task.completed ? '點擊復原（取消完成）' : '標示為完成';
      checkbox.addEventListener('change', () => {
        const liveTask = tasks.find((t) => t.id === task.id);
        if (liveTask) {
          liveTask.completed = checkbox.checked;
        }
        task.completed = checkbox.checked;
        checkbox.title = checkbox.checked ? '點擊復原（取消完成）' : '標示為完成';
        span.classList.toggle('completed', checkbox.checked);
        saveAllDataToFirebase();
        renderView();
      });
      li.appendChild(checkbox);
    }

    const colorDot = document.createElement('span');
    colorDot.className = 'task-color-dot';
    colorDot.style.backgroundColor = task.color || '#f59e0b';

    // 時間標籤：以獨立 span 包裹，手機版 RWD 中可省略顯示
    if (task.startTime) {
      const timeSpan = document.createElement('span');
      timeSpan.className = 'task-modal-time';
      timeSpan.textContent = `[${task.startTime}-${task.endTime}] `;
      span.appendChild(timeSpan);
    }

    const titleSpan = document.createElement('span');
    titleSpan.className = 'task-title-text';
    let titleText = `${task.text}${task.important ? ' [重要]' : ''}${isRecurring ? ' 🔁' : ''}`;
    if (task.location) titleText += ` 📍${task.location}`;
    titleSpan.textContent = titleText;
    span.appendChild(titleSpan);
    mainCol.appendChild(span);

    // 渲染多個可點擊另開分頁的連結網址
    const taskLinks = getTaskLinks(task);
    if (taskLinks.length > 0) {
      const linksRow = document.createElement('div');
      linksRow.className = 'modal-task-links-row';
      taskLinks.forEach((rawUrl) => {
        const safeUrl = normalizeTaskUrl(rawUrl);
        if (!safeUrl) return;
        const linkA = document.createElement('a');
        linkA.className = 'modal-task-link-chip';
        linkA.href = safeUrl;
        linkA.target = '_blank';
        linkA.rel = 'noopener noreferrer';
        linkA.textContent = `🔗 ${rawUrl}`;
        linkA.title = `另開分頁前往：${safeUrl}`;
        linkA.addEventListener('click', (e) => e.stopPropagation());
        linksRow.appendChild(linkA);
      });
      if (linksRow.childElementCount > 0) {
        mainCol.appendChild(linksRow);
      }
    }

    const editBtn = document.createElement('button');
    editBtn.className = 'btn-reschedule';
    editBtn.style.padding = '2px 6px';
    editBtn.textContent = '編輯';
    editBtn.addEventListener('click', () => {
      const liveList = isPersonal ? personalTasks : tasks;
      const liveTask = liveList.find((t) => t.id === task.id) || task;
      openModalForEdit(liveTask);
    });

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.textContent = '刪除';
    deleteBtn.addEventListener('click', () => {
      const liveList = isPersonal ? personalTasks : tasks;
      const liveTask = liveList.find((t) => t.id === task.id) || task;
      if (isRecurring) {
        openDeleteScopeModal(liveTask);
      } else {
        if (isPersonal) {
          personalTasks = personalTasks.filter((t) => t.id !== task.id);
        } else {
          tasks = tasks.filter((t) => t.id !== task.id);
        }
        saveAllDataToFirebase();
        renderModalTasks();
        renderView();
      }
    });

    li.appendChild(colorDot);
    li.appendChild(mainCol);
    li.appendChild(editBtn);
    li.appendChild(deleteBtn);

    modalTaskList.appendChild(li);
  });
}

function saveOrAddTask() {
  const text = taskInput.value.trim();
  const desc = taskDescInput.value.trim();
  let startDateVal = modalTaskStartDate.value;
  let endDateVal = modalTaskEndDate.value;
  const startVal = startTimeInput.value;
  const endVal = endTimeInput.value;
  const isImp = importantCheckbox.checked;

  if (!startDateVal) startDateVal = selectedDateStr;
  if (!endDateVal) endDateVal = startDateVal;

  if (startDateVal > endDateVal) {
    alert('結束日期不可早於開始日期！');
    return;
  }

  const colorVal = selectedColorHex;

  if (!text) {
    alert('請輸入任務內容！');
    return;
  }

  if (startVal >= endVal) {
    alert('結束時間必須晚於開始時間！');
    return;
  }

  const isPersonal = currentMode === 'personal';
  let targetList = isPersonal ? personalTasks : tasks;

  if (editingTaskId) {
    const task = targetList.find((t) => t.id === editingTaskId);
    if (task) {
      const scopeRow = document.getElementById('repeat-edit-scope-row');
      const isSeriesTask = !!(task.seriesId || task.repeatConfig);
      const scopeVal = scopeRow && scopeRow.style.display !== 'none'
        ? (document.querySelector('input[name="repeat-edit-scope"]:checked')?.value || 'this')
        : 'this';

      const locationVal = taskLocationInput ? taskLocationInput.value.trim() : '';
      const linksArr = getLinksFromEditor();
      const linkVal = linksArr[0] || '';
      const baseChanges = {
        text, description: desc,
        startTime: startVal, endTime: endVal,
        important: isImp, color: colorVal,
        date: startDateVal, startDate: startDateVal, endDate: endDateVal,
        location: locationVal, links: linksArr, link: linkVal
      };

      if (isSeriesTask && scopeVal !== 'this') {
        const seriesId = task.seriesId || task.id;
        const seriesTasks = targetList.filter(t => t.seriesId === seriesId || t.id === seriesId);
        seriesTasks.sort((a, b) => (a.startDate || '').localeCompare(b.startDate || ''));

        if (scopeVal === 'all') {
          seriesTasks.forEach(t => {
            Object.assign(t, {
              text, description: desc,
              startTime: startVal, endTime: endVal,
              important: isImp, color: colorVal,
              location: locationVal, links: linksArr, link: linkVal
            });
            if (t.repeatConfig && pendingRepeatConfig) t.repeatConfig = { ...pendingRepeatConfig };
          });
        } else if (scopeVal === 'this_and_after') {
          const thisDate = task.startDate;
          const filtered = targetList.filter(t => !(((t.seriesId === seriesId) || t.id === seriesId) && t.startDate >= thisDate && t.id !== task.id));
          if (isPersonal) personalTasks = filtered;
          else tasks = filtered;

          Object.assign(task, baseChanges);
          const parentConfig = pendingRepeatConfig || (targetList.find(t => t.id === seriesId) || {}).repeatConfig;
          if (parentConfig) {
            const newInstances = generateRecurringInstances(
              { ...baseChanges, id: seriesId, seriesId, repeatConfig: parentConfig },
              parentConfig,
              task.startDate
            ).slice(1);
            if (isPersonal) personalTasks.push(...newInstances);
            else tasks.push(...newInstances);
          }
        }
      } else {
        Object.assign(task, baseChanges);
        if (!task.seriesId && pendingRepeatConfig) {
          task.repeatConfig = { ...pendingRepeatConfig };
          task.seriesId = task.id;
          const newInstances = generateRecurringInstances(task, pendingRepeatConfig, startDateVal).slice(1);
          if (isPersonal) personalTasks.push(...newInstances);
          else tasks.push(...newInstances);
        } else if (!task.seriesId && !pendingRepeatConfig && task.repeatConfig) {
          delete task.repeatConfig;
          delete task.seriesId;
        }
      }

      if (!isPersonal && task.isCourseExam && task.courseId && task.semesterId) {
        const targetSem = semesters.find((s) => s.id === task.semesterId);
        if (targetSem && targetSem.courses) {
          const targetCourse = targetSem.courses.find((c) => c.id === task.courseId);
          if (targetCourse) {
            targetCourse.startTime = startVal;
            targetCourse.endTime = endVal;
          }
        }
      }
    }
  } else {
    const newId = Date.now();
    const locationVal2 = taskLocationInput ? taskLocationInput.value.trim() : '';
    const linksArr2 = getLinksFromEditor();
    const linkVal2 = linksArr2[0] || '';
    const baseTask = {
      id: newId,
      text, description: desc,
      startTime: startVal, endTime: endVal,
      color: colorVal, important: isImp,
      completed: false,
      date: startDateVal, startDate: startDateVal, endDate: endDateVal,
      isPersonal: isPersonal,
      location: locationVal2, links: linksArr2, link: linkVal2
    };

    if (pendingRepeatConfig) {
      baseTask.repeatConfig = { ...pendingRepeatConfig };
      baseTask.seriesId = newId;
      const instances = generateRecurringInstances(baseTask, pendingRepeatConfig, startDateVal);
      if (isPersonal) personalTasks.push(...instances);
      else tasks.push(...instances);
    } else {
      if (isPersonal) personalTasks.push(baseTask);
      else tasks.push(baseTask);
    }
  }

  saveAllDataToFirebase();
  closeModal();
  renderView();
}

function generateRecurringInstances(baseTask, cfg, fromDateStr) {
  const instances = [];
  const maxInstances = 500;
  const { freq, interval = 1, weekdays = [], endType, endDate, endCount } = cfg;

  const endDateObj = endDate ? new Date(endDate) : null;
  const baseStart = new Date(baseTask.startDate);
  const baseEnd = new Date(baseTask.endDate || baseTask.startDate);
  const durationDays = Math.round((baseEnd - baseStart) / 86400000);

  function pushInstance(dateObj) {
    if (endType === 'on_date' && endDateObj && dateObj > endDateObj) return false;
    if (endType === 'after_count' && instances.length >= endCount) return false;
    const instanceDateStr = formatDate(dateObj);
    const instanceEndDate = new Date(dateObj);
    instanceEndDate.setDate(instanceEndDate.getDate() + durationDays);
    const isFirst = instances.length === 0;

    const instanceTask = {
      ...baseTask,
      id: isFirst ? baseTask.id : (String(baseTask.id) + '_r' + instances.length),
      seriesId: baseTask.id,
      date: instanceDateStr,
      startDate: instanceDateStr,
      endDate: formatDate(instanceEndDate),
      completed: false
    };

    if (isFirst) {
      instanceTask.repeatConfig = cfg;
    } else {
      delete instanceTask.repeatConfig;
    }

    instances.push(instanceTask);
    return true;
  }

  const hardStop = new Date(fromDateStr);
  hardStop.setFullYear(hardStop.getFullYear() + 2);

  if (freq === 'weekly' && weekdays.length > 0) {
    const from = new Date(fromDateStr);
    const weekStart = new Date(from);
    weekStart.setDate(from.getDate() - from.getDay());

    let weekCursor = new Date(weekStart);
    let safety = 0;
    while (instances.length < maxInstances && safety++ < 2000) {
      const sortedDays = [...weekdays].sort((a, b) => a - b);
      for (const dow of sortedDays) {
        const d = new Date(weekCursor);
        d.setDate(weekCursor.getDate() + dow);
        if (d >= from && d <= hardStop) {
          if (!pushInstance(d)) break;
        }
      }
      if (instances.length >= maxInstances) break;
      weekCursor.setDate(weekCursor.getDate() + 7 * interval);
      if (weekCursor > hardStop) break;
    }
  } else {
    let current = new Date(fromDateStr);
    let safety = 0;
    while (instances.length < maxInstances && safety++ < 2000) {
      if (current > hardStop) break;
      if (!pushInstance(current)) break;
      const next = new Date(current);
      if (freq === 'daily') next.setDate(next.getDate() + interval);
      else if (freq === 'monthly') next.setMonth(next.getMonth() + interval);
      else if (freq === 'yearly') next.setFullYear(next.getFullYear() + interval);
      current = next;
    }
  }

  return instances;
}

function buildRepeatSummaryText(cfg) {
  if (!cfg) return '不重複';
  const freqMap = { daily: '日', weekly: '週', monthly: '月', yearly: '年' };
  const dayNames = ['日', '一', '二', '三', '四', '五', '六'];
  let s = `每 ${cfg.interval > 1 ? cfg.interval + ' ' : ''}${freqMap[cfg.freq]}`;

  if (cfg.freq === 'weekly' && cfg.weekdays && cfg.weekdays.length > 0) {
    s += `（週${cfg.weekdays.map(d => dayNames[d]).join('、')}）`;
  }

  if (cfg.endType === 'on_date' && cfg.endDate) {
    s += `，至 ${cfg.endDate}`;
  } else if (cfg.endType === 'after_count') {
    s += `，共 ${cfg.endCount} 次`;
  } else {
    s += '，持續';
  }
  return s;
}

function updateRepeatSummaryUI() {
  const summaryText = document.getElementById('repeat-summary-text');
  const clearBtn = document.getElementById('btn-clear-repeat');
  if (summaryText) summaryText.textContent = buildRepeatSummaryText(pendingRepeatConfig);
  if (clearBtn) clearBtn.style.display = pendingRepeatConfig ? 'flex' : 'none';
}

const repeatConfigModal = document.getElementById('repeat-config-modal');
const closeRepeatConfigBtn = document.getElementById('close-repeat-config-btn');
const rcCancelBtn = document.getElementById('rc-cancel-btn');
const rcConfirmBtn = document.getElementById('rc-confirm-btn');
const rcFreqSelect = document.getElementById('rc-freq');
const rcIntervalInput = document.getElementById('rc-interval');
const rcIntervalUnit = document.getElementById('rc-interval-unit');
const rcWeekdaysSection = document.getElementById('rc-weekdays-section');
const rcEndDateInput = document.getElementById('rc-end-date');
const rcEndCountInput = document.getElementById('rc-end-count');
const btnOpenRepeat = document.getElementById('btn-open-repeat');
const btnClearRepeat = document.getElementById('btn-clear-repeat');

const FREQ_UNIT_MAP = { daily: '天', weekly: '週', monthly: '月', yearly: '年' };

function openRepeatConfigModal() {
  const cfg = pendingRepeatConfig || { freq: 'weekly', interval: 1, weekdays: [], endType: 'never', endDate: '', endCount: 10 };

  if (rcFreqSelect) rcFreqSelect.value = cfg.freq;
  if (rcIntervalInput) rcIntervalInput.value = cfg.interval || 1;
  if (rcIntervalUnit) rcIntervalUnit.textContent = FREQ_UNIT_MAP[cfg.freq] || '週';
  if (rcWeekdaysSection) rcWeekdaysSection.style.display = cfg.freq === 'weekly' ? 'flex' : 'none';

  document.querySelectorAll('input[name="rc-weekday"]').forEach(cb => {
    cb.checked = (cfg.weekdays || []).includes(Number(cb.value));
  });

  if (cfg.freq === 'weekly' && (!cfg.weekdays || cfg.weekdays.length === 0)) {
    const startDate = document.getElementById('modal-task-start-date')?.value || selectedDateStr;
    const d = new Date(startDate);
    const dow = d.getDay();
    const cb = document.querySelector(`input[name="rc-weekday"][value="${dow}"]`);
    if (cb) cb.checked = true;
  }

  const endRadio = document.querySelector(`input[name="rc-end"][value="${cfg.endType || 'never'}"]`);
  if (endRadio) endRadio.checked = true;

  if (rcEndDateInput) {
    const defaultEnd = new Date();
    defaultEnd.setFullYear(defaultEnd.getFullYear() + 1);
    rcEndDateInput.value = cfg.endDate || formatDate(defaultEnd);
  }
  if (rcEndCountInput) rcEndCountInput.value = cfg.endCount || 10;

  if (repeatConfigModal) repeatConfigModal.style.display = 'flex';
}

function closeRepeatConfigModal() {
  if (repeatConfigModal) repeatConfigModal.style.display = 'none';
}

function confirmRepeatConfig() {
  const freq = rcFreqSelect ? rcFreqSelect.value : 'weekly';
  const interval = parseInt(rcIntervalInput?.value || 1);
  const weekdays = [...document.querySelectorAll('input[name="rc-weekday"]:checked')].map(cb => Number(cb.value));
  const endType = document.querySelector('input[name="rc-end"]:checked')?.value || 'never';
  const endDate = rcEndDateInput?.value || '';
  const endCount = parseInt(rcEndCountInput?.value || 10);

  if (freq === 'weekly' && weekdays.length === 0) {
    alert('每週重複：請至少選擇一個星期幾！');
    return;
  }

  pendingRepeatConfig = { freq, interval, weekdays, endType, endDate, endCount };
  closeRepeatConfigModal();
  updateRepeatSummaryUI();
}

if (btnOpenRepeat) btnOpenRepeat.addEventListener('click', openRepeatConfigModal);
if (btnClearRepeat) btnClearRepeat.addEventListener('click', () => {
  pendingRepeatConfig = null;
  updateRepeatSummaryUI();
});
if (closeRepeatConfigBtn) closeRepeatConfigBtn.addEventListener('click', closeRepeatConfigModal);
if (rcCancelBtn) rcCancelBtn.addEventListener('click', closeRepeatConfigModal);
if (rcConfirmBtn) rcConfirmBtn.addEventListener('click', confirmRepeatConfig);

if (rcFreqSelect) {
  rcFreqSelect.addEventListener('change', () => {
    const freq = rcFreqSelect.value;
    if (rcIntervalUnit) rcIntervalUnit.textContent = FREQ_UNIT_MAP[freq] || '週';
    if (rcWeekdaysSection) rcWeekdaysSection.style.display = freq === 'weekly' ? 'flex' : 'none';
  });
}

if (rcEndDateInput) rcEndDateInput.addEventListener('focus', () => {
  const r = document.querySelector('input[name="rc-end"][value="on_date"]');
  if (r) r.checked = true;
});
if (rcEndCountInput) rcEndCountInput.addEventListener('focus', () => {
  const r = document.querySelector('input[name="rc-end"][value="after_count"]');
  if (r) r.checked = true;
});

window.addEventListener('click', (e) => {
  if (e.target === repeatConfigModal) closeRepeatConfigModal();
});

if (addBtn) addBtn.addEventListener('click', saveOrAddTask);
if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);

[btnToggleLegend, personalBtnToggleLegend].forEach(btn => {
  if (btn) {
    btn.addEventListener('click', () => {
      if (currentMode === 'personal') {
        isPersonalLegendHidden = true;
      } else {
        isLegendHidden = true;
      }
      saveAllDataToFirebase();
      renderColorLegend();
    });
  }
});

[btnShowLegend, personalBtnShowLegend].forEach(btn => {
  if (btn) {
    btn.addEventListener('click', () => {
      if (currentMode === 'personal') {
        isPersonalLegendHidden = false;
      } else {
        isLegendHidden = false;
      }
      saveAllDataToFirebase();
      renderColorLegend();
    });
  }
});

if (subtaskEditSaveBtn) subtaskEditSaveBtn.addEventListener('click', saveSubtaskEdit);
if (subtaskEditCancelBtn) subtaskEditCancelBtn.addEventListener('click', closeSubtaskEditModal);
if (closeSubtaskEditModalBtn) closeSubtaskEditModalBtn.addEventListener('click', closeSubtaskEditModal);
if (subtaskEditDeleteBtn) {
  subtaskEditDeleteBtn.addEventListener('click', () => {
    if (!editingSubtaskTarget) return;
    if (confirm('確定要刪除此細項任務嗎？')) {
      if (editingSubtaskTarget.originalId) {
        updateOrAddSubtaskPageOverride(editingSubtaskTarget, { isDeletedInSubtaskView: true });
      } else {
        subtaskPageTasks = subtaskPageTasks.filter((t) => t.id !== editingSubtaskTarget.id);
      }
      saveAllDataToFirebase();
      closeSubtaskEditModal();
      renderView();
    }
  });
}

if (weekSwitchWeekBtn) {
  weekSwitchWeekBtn.addEventListener('click', () => {
    weekViewSubMode = 'week';
    renderWeekView();
  });
}
if (weekSwitchDayBtn) {
  weekSwitchDayBtn.addEventListener('click', () => {
    weekViewSubMode = 'day';
    renderWeekView();
  });
}

if (subtaskSwitchMonthBtn) {
  subtaskSwitchMonthBtn.addEventListener('click', () => {
    subtaskViewSubMode = 'month';
    renderSubtaskView();
  });
}
if (subtaskSwitchWeekBtn) {
  subtaskSwitchWeekBtn.addEventListener('click', () => {
    subtaskViewSubMode = 'week';
    renderSubtaskView();
  });
}
if (subtaskSwitchDayBtn) {
  subtaskSwitchDayBtn.addEventListener('click', () => {
    if (subtaskDateInput && subtaskDateInput.value) {
      currentDate = new Date(`${subtaskDateInput.value}T00:00:00`);
    }
    subtaskViewSubMode = 'day';
    renderSubtaskView();
  });
}

window.addEventListener('click', (e) => {
  if (e.target === taskModal) closeModal();
  if (e.target === courseModal && courseModal) courseModal.style.display = 'none';
  if (e.target === semesterModal && semesterModal) semesterModal.style.display = 'none';
  if (e.target === subtaskEditModal && subtaskEditModal) closeSubtaskEditModal();
  if (e.target === guideModal && guideModal) guideModal.style.display = 'none';
  if (e.target === deleteScopeModal && deleteScopeModal) closeDeleteScopeModal();
  if (e.target === legendModal && legendModal) legendModal.style.display = 'none';
  if (e.target === graduationGpaModal && graduationGpaModal) graduationGpaModal.style.display = 'none';
  if (e.target === importTimetableModal && importTimetableModal) importTimetableModal.style.display = 'none';
});

if (viewPersonalBtn) viewPersonalBtn.addEventListener('click', () => { currentMode = 'personal'; setActiveNavBtn(viewPersonalBtn); renderView(); });
if (viewMonthBtn) viewMonthBtn.addEventListener('click', () => { currentMode = 'month'; monthViewSubMode = 'calendar'; setActiveNavBtn(viewMonthBtn); renderView(); });
if (viewMonthlyGoalsBtn) viewMonthlyGoalsBtn.addEventListener('click', () => { currentMode = 'goals'; activeGoalMonthId = null; setActiveNavBtn(viewMonthlyGoalsBtn); renderView(); });
if (viewWeekBtn) viewWeekBtn.addEventListener('click', () => { currentMode = 'week'; setActiveNavBtn(viewWeekBtn); renderView(); });
if (viewMatrixBtn) viewMatrixBtn.addEventListener('click', () => { currentMode = 'month'; monthViewSubMode = 'matrix'; setActiveNavBtn(viewMonthBtn); renderView(); });
if (viewSubtaskBtn) viewSubtaskBtn.addEventListener('click', () => { currentMode = 'subtask'; setActiveNavBtn(viewSubtaskBtn); renderView(); });
if (viewOverdueBtn) viewOverdueBtn.addEventListener('click', () => { currentMode = 'month'; monthViewSubMode = 'overdue'; setActiveNavBtn(viewMonthBtn); renderView(); });

if (monthSubviewCalendarBtn) {
  monthSubviewCalendarBtn.addEventListener('click', () => {
    monthViewSubMode = 'calendar';
    renderView();
  });
}
if (monthSubviewMatrixBtn) {
  monthSubviewMatrixBtn.addEventListener('click', () => {
    monthViewSubMode = 'matrix';
    renderView();
  });
}
if (monthSubviewOverdueBtn) {
  monthSubviewOverdueBtn.addEventListener('click', () => {
    monthViewSubMode = 'overdue';
    renderView();
  });
}

function setActiveNavBtn(activeBtn) {
  const allBtns = document.querySelectorAll('.sidebar .nav-btn');
  allBtns.forEach((btn) => btn.classList.remove('active'));
  activeBtn.classList.add('active');
  if (window.innerWidth <= 768) closeSidebar();
}

const sidebarToggleBtn = document.getElementById('sidebar-toggle-btn');
const mobileOpenBtn = document.getElementById('mobile-open-btn');
const sidebarCloseBtn = document.getElementById('sidebar-close-btn');
const sidebarBackdrop = document.getElementById('sidebar-backdrop');
const sidebar = document.getElementById('sidebar');

function toggleSidebar() {
  if (window.innerWidth <= 768) {
    if (sidebar.classList.contains('open')) closeSidebar();
    else openSidebar();
  } else {
    sidebar.classList.toggle('collapsed');
  }
}

function openSidebar() {
  if (sidebar) sidebar.classList.add('open');
  if (sidebarBackdrop) sidebarBackdrop.classList.add('active');
  document.body.classList.add('sidebar-open');
}

function closeSidebar() {
  if (sidebar) sidebar.classList.remove('open');
  if (sidebarBackdrop) sidebarBackdrop.classList.remove('active');
  document.body.classList.remove('sidebar-open');
}

if (sidebarToggleBtn) sidebarToggleBtn.addEventListener('click', toggleSidebar);
if (mobileOpenBtn) mobileOpenBtn.addEventListener('click', openSidebar);
if (sidebarCloseBtn) sidebarCloseBtn.addEventListener('click', closeSidebar);
if (sidebarBackdrop) sidebarBackdrop.addEventListener('click', closeSidebar);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeSidebar();
    if (repeatConfigModal && repeatConfigModal.style.display !== 'none') {
      closeRepeatConfigModal();
    } else {
      closeModal();
      if (courseModal) courseModal.style.display = 'none';
      if (semesterModal) semesterModal.style.display = 'none';
      if (subtaskEditModal) closeSubtaskEditModal();
      if (guideModal) guideModal.style.display = 'none';
      if (deleteScopeModal) closeDeleteScopeModal();
      if (legendModal) legendModal.style.display = 'none';
      if (graduationGpaModal) graduationGpaModal.style.display = 'none';
      if (importTimetableModal) importTimetableModal.style.display = 'none';
    }
  }
});

if (prevBtn) {
  prevBtn.addEventListener('click', () => {
    if (currentMode === 'month' || currentMode === 'personal') {
      currentDate.setMonth(currentDate.getMonth() - 1);
    } else if (currentMode === 'subtask') {
      if (subtaskViewSubMode === 'day') {
        currentDate.setDate(currentDate.getDate() - 1);
        if (subtaskDateInput) subtaskDateInput.value = formatDate(currentDate);
      } else if (subtaskViewSubMode === 'week') {
        currentDate.setDate(currentDate.getDate() - 7);
      } else {
        currentDate.setMonth(currentDate.getMonth() - 1);
      }
    } else if (currentMode === 'week') {
      if (weekViewSubMode === 'day') {
        currentDate.setDate(currentDate.getDate() - 1);
      } else {
        currentDate.setDate(currentDate.getDate() - 7);
      }
    }
    renderView();
  });
}

if (nextBtn) {
  nextBtn.addEventListener('click', () => {
    if (currentMode === 'month' || currentMode === 'personal') {
      currentDate.setMonth(currentDate.getMonth() + 1);
    } else if (currentMode === 'subtask') {
      if (subtaskViewSubMode === 'day') {
        currentDate.setDate(currentDate.getDate() + 1);
        if (subtaskDateInput) subtaskDateInput.value = formatDate(currentDate);
      } else if (subtaskViewSubMode === 'week') {
        currentDate.setDate(currentDate.getDate() + 7);
      } else {
        currentDate.setMonth(currentDate.getMonth() + 1);
      }
    } else if (currentMode === 'week') {
      if (weekViewSubMode === 'day') {
        currentDate.setDate(currentDate.getDate() + 1);
      } else {
        currentDate.setDate(currentDate.getDate() + 7);
      }
    }
    renderView();
  });
}

if (todayBtn) {
  todayBtn.addEventListener('click', () => {
    currentDate = new Date();
    selectedDateStr = formatDate(currentDate);
    if (currentMode === 'course') {
      const curSem = getCurrentSemester();
      currentWeekOffset = calculateCurrentSemesterWeek(curSem);
    } else if (currentMode === 'subtask') {
      if (subtaskDateInput) subtaskDateInput.value = selectedDateStr;
    }
    renderView();
  });
}

// ==========================================
// 月目標 (整合版：單一目標清單 + 點擊切換 ❌️ / ✅️ / ✎ + 簡短說明文)
// ==========================================
const GOAL_STATUS_CONFIG = {
  edit: { icon: '✎', label: '進行中 / 規劃中 (點擊切換)', next: 'done', cssClass: 'status-edit' },
  done: { icon: '✅', label: '已達成 (點擊切換)', next: 'fail', cssClass: 'status-done' },
  fail: { icon: '❌', label: '未達成 (點擊切換)', next: 'edit', cssClass: 'status-fail' }
};

function normalizeMonthlyGoal(g) {
  if (!g) return g;
  if (!Array.isArray(g.todos)) g.todos = [];
  if (!Array.isArray(g.songs)) g.songs = [];
  if (!Array.isArray(g.goals)) {
    g.goals = [];
    if (Array.isArray(g.reviews)) {
      g.reviews.forEach(r => {
        g.goals.push({
          status: r.status === 'done' ? 'done' : (r.status === 'fail' ? 'fail' : 'edit'),
          text: r.text || '',
          note: r.note || ''
        });
      });
    }
    if (Array.isArray(g.initialGoals)) {
      g.initialGoals.forEach(ig => {
        if (!g.goals.some(m => m.text === ig.text)) {
          g.goals.push({
            status: ig.done ? 'done' : 'edit',
            text: ig.text || '',
            note: ''
          });
        }
      });
    }
  }
  return g;
}

function renderMonthlyGoalsView() {
  if (!monthlyGoalsContainer) return;
  if (!activeGoalMonthId) {
    renderMonthlyGoalsOverview();
  } else {
    renderMonthlyGoalDetail(activeGoalMonthId);
  }
}

function renderMonthlyGoalsOverview() {
  let tableRows = '';
  if (monthlyGoals.length === 0) {
    tableRows = `
      <tr>
        <td colspan="5" style="text-align: center; color: #787774; padding: 36px 16px; font-size: 0.95rem;">
          🌱 目前尚未建立月計畫，點擊上方「🔆 新一個月的目標 👊」開始規劃！
        </td>
      </tr>
    `;
  } else {
    monthlyGoals.forEach((goal) => {
      normalizeMonthlyGoal(goal);
      let statusClass = 'status-in-progress';
      if (goal.status === 'Done') statusClass = 'status-done';
      else if (goal.status === 'Plan') statusClass = 'status-plan';

      const totalCount = (goal.goals || []).length;
      const doneCount = (goal.goals || []).filter(item => item.status === 'done').length;
      const progressBadge = totalCount > 0 ? `<span style="font-size: 0.78rem; color: #5f6368; margin-left: 6px;">(${doneCount}/${totalCount})</span>` : '';

      tableRows += `
        <tr class="notion-goal-row-item" data-goal-id="${goal.id}" style="cursor: pointer;">
          <td>
            <div class="notion-row-title" style="display: inline-flex; align-items: center; gap: 6px;">
              <span>📄</span>
              <span style="font-weight: 600;">${escapeHtml(goal.title)}</span>
              ${progressBadge}
            </div>
          </td>
          <td>${escapeHtml(goal.date || '')}</td>
          <td>
            <span class="notion-status-pill ${statusClass}">
              ● ${escapeHtml(goal.status || 'In progress')}
            </span>
          </td>
          <td style="color: #787774;">${escapeHtml(goal.note || '')}</td>
          <td style="text-align: center;">
            <button type="button" class="btn-item-del" data-delete-goal-id="${goal.id}" title="刪除此月目標" style="opacity: 0.7; font-size: 0.9rem; padding: 4px 8px;">🗑️</button>
          </td>
        </tr>
      `;
    });
  }

  monthlyGoalsContainer.innerHTML = `
    <div class="notion-overview-header">
      <h1 class="notion-page-title">《月計畫》</h1>
      <div class="notion-action-btn-row">
        <button type="button" class="btn-notion-primary" id="btn-add-new-month-goal">
          🔆 新一個月的目標 👊
        </button>
      </div>
      <div style="font-size: 1.15rem; font-weight: 600; margin-bottom: 12px; color: #37352f;">
        月份目標
      </div>
      <div class="notion-table-wrapper">
        <table class="notion-table">
          <thead>
            <tr>
              <th style="width: 28%;">年/月</th>
              <th style="width: 16%;">Date</th>
              <th style="width: 18%;">Status</th>
              <th>備註</th>
              <th style="width: 60px; text-align: center;">操作</th>
            </tr>
          </thead>
          <tbody>
            ${tableRows}
          </tbody>
        </table>
      </div>
    </div>
  `;

  // Row click to open detail
  monthlyGoalsContainer.querySelectorAll('.notion-goal-row-item').forEach(tr => {
    tr.addEventListener('click', (e) => {
      if (e.target.closest('[data-delete-goal-id]')) return;
      activeGoalMonthId = tr.getAttribute('data-goal-id');
      renderMonthlyGoalsView();
    });
  });

  // Delete goal button
  monthlyGoalsContainer.querySelectorAll('[data-delete-goal-id]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const gId = btn.getAttribute('data-delete-goal-id');
      const target = monthlyGoals.find(g => g.id === gId);
      if (confirm(`確定要刪除「${target ? target.title : '此目標'}」嗎？`)) {
        monthlyGoals = monthlyGoals.filter(g => g.id !== gId);
        saveAllDataToFirebase();
        renderMonthlyGoalsView();
      }
    });
  });

  // Add new month goal button
  const addBtn = document.getElementById('btn-add-new-month-goal');
  if (addBtn) {
    addBtn.addEventListener('click', () => {
      const now = new Date();
      const defaultTitle = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}`;
      const defaultDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
      const newTitle = prompt('請輸入新月份目標標題（例如：2026/11 或 115-2學期目標）：', defaultTitle);
      if (!newTitle || !newTitle.trim()) return;
      const newGoal = {
        id: 'goal-' + Date.now(),
        title: newTitle.trim(),
        date: defaultDate,
        status: 'In progress',
        note: '',
        todos: [],
        goals: [],
        motto: '',
        otherGains: '',
        songs: []
      };
      monthlyGoals.unshift(newGoal);
      saveAllDataToFirebase();
      activeGoalMonthId = newGoal.id;
      renderMonthlyGoalsView();
    });
  }
}

function renderMonthlyGoalDetail(goalId) {
  const goal = monthlyGoals.find(g => g.id === goalId);
  if (!goal) {
    activeGoalMonthId = null;
    renderMonthlyGoalsView();
    return;
  }

  normalizeMonthlyGoal(goal);

  // 1. 統一「當月目標」HTML (粗黑色標題 + 左側點擊切換 ❌️ / ✅️ / ✎ + 自動換行加長說明文)
  let unifiedGoalsHtml = '';
  (goal.goals || []).forEach((item, index) => {
    const st = GOAL_STATUS_CONFIG[item.status] || GOAL_STATUS_CONFIG.edit;
    unifiedGoalsHtml += `
      <div class="notion-goal-row">
        <button type="button"
                class="goal-status-toggle-btn ${st.cssClass}"
                data-toggle-goal-status="${index}"
                title="${st.label}">
          ${st.icon}
        </button>
        <div class="goal-content-col">
          <input type="text"
                 class="goal-bold-title-input"
                 data-goal-title-index="${index}"
                 value="${escapeHtml(item.text)}"
                 placeholder="輸入當月目標...">
          <textarea class="goal-short-desc-input"
                    data-goal-desc-index="${index}"
                    rows="1"
                    placeholder="點此新增簡短說明文或執行心得...">${escapeHtml(item.note || '')}</textarea>
        </div>
        <button type="button" class="btn-item-del" data-del-goal-item="${index}" title="刪除此目標">✕</button>
      </div>
    `;
  });

  // 2. Songs HTML
  let songsHtml = '';
  (goal.songs || []).forEach((song, index) => {
    songsHtml += `
      <div class="notion-song-item">
        <span class="notion-bullet">•</span>
        <span style="flex: 1;">${escapeHtml(song)}</span>
        <button type="button" class="btn-item-del" data-del-song="${index}">✕</button>
      </div>
    `;
  });

  monthlyGoalsContainer.innerHTML = `
    <div class="notion-detail-nav">
      <button type="button" class="btn-notion-back" id="btn-goal-back">
        ← 回到月計畫清單
      </button>
      <button type="button" class="btn-notion-back" style="color: #d93025;" id="btn-goal-delete">
        🗑️ 刪除此月份
      </button>
    </div>

    <input type="text" class="notion-title-input" id="goal-title-input" value="${escapeHtml(goal.title)}" placeholder="月份標題...">

    <div class="notion-property-grid">
      <div class="notion-prop-label">📅 Date</div>
      <div class="notion-prop-val">
        <input type="date" id="goal-prop-date" value="${goal.date || ''}">
      </div>
      <div class="notion-prop-label">⚙️ Status</div>
      <div class="notion-prop-val">
        <select id="goal-prop-status">
          <option value="In progress" ${goal.status === 'In progress' ? 'selected' : ''}>🔵 In progress</option>
          <option value="Done" ${goal.status === 'Done' ? 'selected' : ''}>🟢 Done</option>
          <option value="Plan" ${goal.status === 'Plan' ? 'selected' : ''}>⚪ Plan</option>
        </select>
      </div>
      <div class="notion-prop-label">💬 備註</div>
      <div class="notion-prop-val">
        <input type="text" id="goal-prop-note" style="width: 100%;" value="${escapeHtml(goal.note || '')}" placeholder="輸入本月整體備註...">
      </div>
    </div>

    <!-- 當月目標 Card -->
    <div class="notion-card card-gray" id="goal-section-unified-goals">
      <div class="notion-card-title">
        <span>🎯 當月目標</span>
        <span style="font-size: 0.8rem; font-weight: 400; color: #5f6368;">點擊左側圖示切換：✎ 進行中 / ✅ 達成 / ❌ 未達成</span>
      </div>
      <div class="notion-goal-list">
        ${unifiedGoalsHtml || '<div style="color: #8c8b88; font-size: 0.9rem; padding: 6px 0;">尚未建立當月目標，請於下方新增！</div>'}
      </div>

      <div class="notion-add-goal-box">
        <div class="notion-add-goal-top">
          <input type="text" class="notion-add-input" id="new-unified-goal-title" style="font-weight: 700; color: #000;" placeholder="+ 輸入新的當月目標 (按 Enter 新增)...">
          <button type="button" class="btn-notion-primary" id="btn-add-unified-goal">+ 新增目標</button>
        </div>
        <textarea class="notion-add-input goal-short-desc-input" id="new-unified-goal-desc" rows="1" placeholder="簡短說明文（選填，建立後也可隨時點擊修改）..."></textarea>
      </div>

      <!-- 補充 or 其他 -->
      <div class="notion-motto-box">
        <div style="font-size: 0.85rem; color: #b45309; margin-bottom: 6px; font-weight: 600;">💭 補充 or 其他：</div>
        <textarea id="goal-motto-input" class="notion-add-input" rows="2" style="width: 100%; font-weight: 500; font-family: inherit; resize: vertical;" placeholder="輸入補充或其它內容...">${escapeHtml(goal.motto || '')}</textarea>
      </div>
    </div>

    <!-- 其他收穫 Card -->
    <div class="notion-card card-gray" id="goal-section-gains">
      <div class="notion-card-title">⭐ 其他收穫</div>
      <textarea class="notion-gains-textarea" id="goal-gains-textarea" rows="4" placeholder="在此記錄本月的隨想、收穫、生活感悟...">${escapeHtml(goal.otherGains || '')}</textarea>
    </div>

    <!-- 當月愛歌 Card -->
    <div class="notion-card card-blue" id="goal-section-songs">
      <div class="notion-card-title">當月愛歌 🎶</div>
      <div class="notion-song-list">
        ${songsHtml || '<div style="color: #8c8b88; font-size: 0.9rem;">目前尚未加入喜愛的歌曲</div>'}
      </div>
      <div class="notion-add-row">
        <input type="text" class="notion-add-input" id="new-song-input" placeholder="+ 加入愛歌歌名 (按 Enter 儲存)...">
        <button type="button" class="btn-notion-primary" id="btn-add-song">+ 新增愛歌</button>
      </div>
    </div>
  `;

  // Auto-resize for all short description textareas
  const autoResize = (el) => {
    el.style.height = 'auto';
    el.style.height = el.scrollHeight + 'px';
  };
  monthlyGoalsContainer.querySelectorAll('textarea.goal-short-desc-input').forEach(ta => {
    autoResize(ta);
    ta.addEventListener('input', () => autoResize(ta));
  });

  // Back button
  document.getElementById('btn-goal-back').addEventListener('click', () => {
    activeGoalMonthId = null;
    renderMonthlyGoalsView();
  });

  // Delete goal
  document.getElementById('btn-goal-delete').addEventListener('click', () => {
    if (confirm(`確定要刪除「${goal.title}」此月份資料嗎？`)) {
      monthlyGoals = monthlyGoals.filter(g => g.id !== goal.id);
      saveAllDataToFirebase();
      activeGoalMonthId = null;
      renderMonthlyGoalsView();
    }
  });

  // Property changes
  const titleInput = document.getElementById('goal-title-input');
  titleInput.addEventListener('change', () => {
    goal.title = titleInput.value.trim() || '未命名月份';
    saveAllDataToFirebase();
  });

  const dateInput = document.getElementById('goal-prop-date');
  dateInput.addEventListener('change', () => {
    goal.date = dateInput.value;
    saveAllDataToFirebase();
  });

  const statusSelect = document.getElementById('goal-prop-status');
  statusSelect.addEventListener('change', () => {
    goal.status = statusSelect.value;
    saveAllDataToFirebase();
  });

  const noteInput = document.getElementById('goal-prop-note');
  noteInput.addEventListener('change', () => {
    goal.note = noteInput.value.trim();
    saveAllDataToFirebase();
  });

  const mottoInput = document.getElementById('goal-motto-input');
  mottoInput.addEventListener('change', () => {
    goal.motto = mottoInput.value.trim();
    saveAllDataToFirebase();
  });

  const gainsTextarea = document.getElementById('goal-gains-textarea');
  gainsTextarea.addEventListener('change', () => {
    goal.otherGains = gainsTextarea.value;
    saveAllDataToFirebase();
  });

  // 狀態切換按鈕：點擊在 ✎ -> ✅ -> ❌ 之間循環切換
  monthlyGoalsContainer.querySelectorAll('[data-toggle-goal-status]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.getAttribute('data-toggle-goal-status'), 10);
      if (goal.goals && goal.goals[idx]) {
        const curStatus = goal.goals[idx].status || 'edit';
        const nextStatus = (GOAL_STATUS_CONFIG[curStatus] || GOAL_STATUS_CONFIG.edit).next;
        goal.goals[idx].status = nextStatus;
        saveAllDataToFirebase();
        renderMonthlyGoalDetail(goalId);
      }
    });
  });

  // 修改當月目標標題 (粗黑字)
  monthlyGoalsContainer.querySelectorAll('[data-goal-title-index]').forEach(inp => {
    inp.addEventListener('change', () => {
      const idx = parseInt(inp.getAttribute('data-goal-title-index'), 10);
      if (goal.goals && goal.goals[idx]) {
        const val = inp.value.trim();
        if (val) {
          goal.goals[idx].text = val;
        } else {
          inp.value = goal.goals[idx].text;
        }
        saveAllDataToFirebase();
      }
    });
  });

  // 修改簡短說明文
  monthlyGoalsContainer.querySelectorAll('[data-goal-desc-index]').forEach(inp => {
    inp.addEventListener('change', () => {
      const idx = parseInt(inp.getAttribute('data-goal-desc-index'), 10);
      if (goal.goals && goal.goals[idx]) {
        goal.goals[idx].note = inp.value.trim();
        saveAllDataToFirebase();
      }
    });
  });

  // 刪除單一目標
  monthlyGoalsContainer.querySelectorAll('[data-del-goal-item]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.getAttribute('data-del-goal-item'), 10);
      if (goal.goals) {
        goal.goals.splice(idx, 1);
        saveAllDataToFirebase();
        renderMonthlyGoalDetail(goalId);
      }
    });
  });

  // 新增當月目標 + 簡短說明文
  const newGoalTitleInput = document.getElementById('new-unified-goal-title');
  const newGoalDescInput = document.getElementById('new-unified-goal-desc');
  const btnAddUnifiedGoal = document.getElementById('btn-add-unified-goal');

  const handleAddUnifiedGoal = () => {
    const titleVal = newGoalTitleInput ? newGoalTitleInput.value.trim() : '';
    if (!titleVal) {
      alert('請輸入當月目標名稱！');
      return;
    }
    const descVal = newGoalDescInput ? newGoalDescInput.value.trim() : '';
    if (!goal.goals) goal.goals = [];
    goal.goals.push({
      status: 'edit',
      text: titleVal,
      note: descVal
    });
    saveAllDataToFirebase();
    renderMonthlyGoalDetail(goalId);
  };

  if (btnAddUnifiedGoal) btnAddUnifiedGoal.addEventListener('click', handleAddUnifiedGoal);
  if (newGoalTitleInput) {
    newGoalTitleInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleAddUnifiedGoal();
    });
  }

  // Delete: Song
  monthlyGoalsContainer.querySelectorAll('[data-del-song]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.getAttribute('data-del-song'), 10);
      if (goal.songs) {
        goal.songs.splice(idx, 1);
        saveAllDataToFirebase();
        renderMonthlyGoalDetail(goalId);
      }
    });
  });

  // Add: Song
  const newSongInput = document.getElementById('new-song-input');
  const btnAddSong = document.getElementById('btn-add-song');
  const handleAddSong = () => {
    const songVal = newSongInput.value.trim();
    if (!songVal) return;
    if (!goal.songs) goal.songs = [];
    goal.songs.push(songVal);
    saveAllDataToFirebase();
    renderMonthlyGoalDetail(goalId);
  };
  if (btnAddSong) btnAddSong.addEventListener('click', handleAddSong);
  if (newSongInput) {
    newSongInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleAddSong();
    });
  }
}

// ==========================================
// 畢業門檻進度 & 整體 GPA 回顧與計算 + 智慧匯入課表
// ==========================================
const graduationGpaModal = document.getElementById('graduation-gpa-modal');
const graduationGpaBody = document.getElementById('graduation-gpa-body');
const openGraduationGpaBtn = document.getElementById('open-graduation-gpa-btn');
const closeGraduationGpaModalBtn = document.getElementById('close-graduation-gpa-modal-btn');
const toggleGpaSettingsBtn = document.getElementById('toggle-gpa-settings-btn');

const importTimetableModal = document.getElementById('import-timetable-modal');
const openImportTimetableBtn = document.getElementById('open-import-timetable-btn');
const closeImportTimetableModalBtn = document.getElementById('close-import-timetable-modal-btn');
const importTimetableTextarea = document.getElementById('import-timetable-textarea');
const importTimetableFile = document.getElementById('import-timetable-file');
const btnLoadImportSample = document.getElementById('btn-load-import-sample');
const btnDownloadImportCsv = document.getElementById('btn-download-import-csv');
const btnParseTimetable = document.getElementById('btn-parse-timetable');
const importPreviewSection = document.getElementById('import-preview-section');
const importPreviewSummary = document.getElementById('import-preview-summary');
const importPreviewTbody = document.getElementById('import-preview-tbody');
const importClearExistingCheckbox = document.getElementById('import-clear-existing-checkbox');
const btnConfirmImportTimetable = document.getElementById('btn-confirm-import-timetable');

const DOMAIN_DISPLAY_ORDER = [
  { key: '系必修', color: '#34d6fe' },
  { key: '系選修', color: '#7de173' },
  { key: '通識', color: '#ffb6c1' },
  { key: '國文', color: '#fae66e' },
  { key: '英文', color: '#ffaf64' },
  { key: '社會實踐', color: '#10b981' },
  { key: '自由選修', color: '#8b5cf6' },
  { key: '體育', color: '#9e9e9e' },
  { key: '社團', color: '#e8b8ff' }
];

const GRADE_DIST_ORDER = ['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D', 'F', 'P'];

function getCourseEffectiveCategory(course) {
  if (course && course.category) return course.category;
  const inferred = inferCourseCategoryByColor(course?.color);
  return inferred || '其他';
}

function getGradePointMap() {
  return Number(graduationSettings.gpaScale) === 4.0 ? GRADE_POINTS_40 : GRADE_POINTS_43;
}

function computeGraduationAndGpaMetrics() {
  const gpMap = getGradePointMap();
  const domainEarned = {};
  DOMAIN_DISPLAY_ORDER.forEach((d) => { domainEarned[d.key] = 0; });
  domainEarned['其他'] = 0;

  let totalEarnedCredits = 0;
  let totalInProgressCredits = 0;

  let overallPointsSum = 0;
  let overallGpaCredits = 0;
  let majorPointsSum = 0;
  let majorGpaCredits = 0;

  const overallDist = {};
  const majorDist = {};
  GRADE_DIST_ORDER.forEach((g) => { overallDist[g] = 0; majorDist[g] = 0; });

  const semesterSeries = [];

  // 依開學日由早到晚排列學期作為趨勢線順序
  const sortedSems = [...semesters].sort((a, b) => (a.startDate || '').localeCompare(b.startDate || ''));

  sortedSems.forEach((sem) => {
    let semOverallPts = 0;
    let semOverallCr = 0;
    let semMajorPts = 0;
    let semMajorCr = 0;
    let semEarnedCr = 0;

    (sem.courses || []).forEach((c) => {
      const cr = Math.max(0, Number(c.credits) || 0);
      const cat = getCourseEffectiveCategory(c);
      const isMajor = cat === '系必修' || cat === '系選修';
      const grade = (c.grade || '').trim();

      if (!grade) {
        if (cr > 0) totalInProgressCredits += cr;
        return;
      }

      if (PASSING_GRADES.has(grade) && cr > 0) {
        totalEarnedCredits += cr;
        semEarnedCr += cr;
        domainEarned[cat] = (domainEarned[cat] || 0) + cr;
      }

      if (GRADE_DIST_ORDER.includes(grade)) {
        overallDist[grade] = (overallDist[grade] || 0) + 1;
        if (isMajor) majorDist[grade] = (majorDist[grade] || 0) + 1;
      }

      if (Object.prototype.hasOwnProperty.call(gpMap, grade) && cr > 0) {
        const gp = gpMap[grade];
        overallPointsSum += gp * cr;
        overallGpaCredits += cr;
        semOverallPts += gp * cr;
        semOverallCr += cr;

        if (isMajor) {
          majorPointsSum += gp * cr;
          majorGpaCredits += cr;
          semMajorPts += gp * cr;
          semMajorCr += cr;
        }
      }
    });

    semesterSeries.push({
      id: sem.id,
      name: sem.name,
      overallGpa: semOverallCr > 0 ? +(semOverallPts / semOverallCr).toFixed(2) : null,
      majorGpa: semMajorCr > 0 ? +(semMajorPts / semMajorCr).toFixed(2) : null,
      earnedCredits: semEarnedCr
    });
  });

  const totalTarget = Math.max(1, Number(graduationSettings.totalCredits) || 128);
  const progressPct = Math.min(100, (totalEarnedCredits / totalTarget) * 100);
  const remainingCredits = Math.max(0, totalTarget - totalEarnedCredits);

  return {
    totalTarget,
    totalEarnedCredits,
    totalInProgressCredits,
    progressPct,
    remainingCredits,
    overallGpa: overallGpaCredits > 0 ? (overallPointsSum / overallGpaCredits).toFixed(2) : '0',
    hasOverallGrades: overallGpaCredits > 0,
    majorGpa: majorGpaCredits > 0 ? (majorPointsSum / majorGpaCredits).toFixed(2) : '—',
    hasMajorGrades: majorGpaCredits > 0,
    domainEarned,
    semesterSeries,
    overallDist,
    majorDist
  };
}

function buildGpaTrendSvg(series, scope) {
  const scale = Number(graduationSettings.gpaScale) || 4.3;
  const pts = series.filter((s) => (scope === 'major' ? s.majorGpa !== null : s.overallGpa !== null));
  if (pts.length === 0) {
    return '<div class="gpa-chart-placeholder">輸入成績後顯示各學期趨勢</div>';
  }

  const W = 540;
  const H = 165;
  const padL = 36;
  const padR = 24;
  const padT = 22;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const yTicks = [0, +(scale / 2).toFixed(1), scale];
  let gridLines = '';
  yTicks.forEach((tv) => {
    const y = padT + plotH - (tv / scale) * plotH;
    gridLines += `
      <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#eceff1" stroke-dasharray="3,3" />
      <text x="${padL - 6}" y="${y + 4}" text-anchor="end" font-size="10" fill="#70757a">${tv}</text>
    `;
  });

  const coords = pts.map((item, idx) => {
    const val = scope === 'major' ? item.majorGpa : item.overallGpa;
    const x = pts.length === 1 ? padL + plotW / 2 : padL + (idx / (pts.length - 1)) * plotW;
    const y = padT + plotH - (val / scale) * plotH;
    return { x, y, val, name: item.name };
  });

  const polyPoints = coords.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const dots = coords.map((p) => `
    <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.5" fill="#1a73e8" stroke="#ffffff" stroke-width="2" />
    <text x="${p.x.toFixed(1)}" y="${(p.y - 9).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="#1a73e8">${p.val.toFixed(2)}</text>
    <text x="${p.x.toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="11" fill="#5f6368">${escapeHtml(p.name)}</text>
  `).join('');

  return `
    <svg viewBox="0 0 ${W} ${H}" style="width: 100%; height: auto; display: block;">
      ${gridLines}
      ${coords.length > 1 ? `<polyline fill="none" stroke="#1a73e8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${polyPoints}" />` : ''}
      ${dots}
    </svg>
  `;
}

function buildGradeDistHtml(distObj) {
  const entries = GRADE_DIST_ORDER.map((g) => ({ grade: g, count: distObj[g] || 0 })).filter((e) => e.count > 0);
  if (entries.length === 0) {
    return '<div class="gpa-chart-placeholder">輸入成績後顯示分佈</div>';
  }
  const maxCount = Math.max(...entries.map((e) => e.count), 1);
  return `
    <div class="gpa-dist-list">
      ${entries.map((e) => `
        <div class="gpa-dist-row">
          <span style="font-weight: 700; color: #3c4043;">${e.grade}</span>
          <div class="gpa-dist-bar-track">
            <div class="gpa-dist-bar-fill" style="width: ${(e.count / maxCount) * 100}%;"></div>
          </div>
          <span style="text-align: right; color: #5f6368;">${e.count} 門</span>
        </div>
      `).join('')}
    </div>
  `;
}

function renderGraduationGpaDashboard() {
  if (!graduationGpaBody) return;
  if (!gpaActiveSemesterId || !semesters.some((s) => s.id === gpaActiveSemesterId)) {
    gpaActiveSemesterId = getCurrentSemester()?.id || (semesters[0]?.id || '');
  }

  const m = computeGraduationAndGpaMetrics();
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - m.progressPct / 100);
  const scaleText = Number(graduationSettings.gpaScale) === 4.0 ? '4.0' : '4.3';
  const pctFormatted = Number.isInteger(m.progressPct) ? m.progressPct : m.progressPct.toFixed(1);

  const settingsHtml = showGpaSettingsPanel ? `
    <div class="gpa-settings-panel">
      <div style="font-weight: 700; font-size: 0.9rem; color: #202124;">⚙️ 畢業門檻與 GPA 制度設定</div>
      <div class="gpa-settings-grid">
        <div class="gpa-setting-item">
          <span>畢業總學分</span>
          <input type="number" id="gpa-set-total-credits" min="1" max="300" value="${m.totalTarget}">
        </div>
        <div class="gpa-setting-item">
          <span>GPA 滿分</span>
          <select id="gpa-set-scale">
            <option value="4.3" ${scaleText === '4.3' ? 'selected' : ''}>4.3 制</option>
            <option value="4.0" ${scaleText === '4.0' ? 'selected' : ''}>4.0 制</option>
          </select>
        </div>
        ${DOMAIN_DISPLAY_ORDER.map((d) => `
          <div class="gpa-setting-item">
            <span>${d.key}</span>
            <input type="number" class="gpa-domain-target-input" data-domain="${d.key}" min="0" max="200" value="${Number(graduationSettings.domainTargets[d.key] || 0)}">
          </div>
        `).join('')}
      </div>
      <div style="display: flex; justify-content: flex-end; gap: 8px;">
        <button type="button" id="btn-save-gpa-settings" style="padding: 6px 14px; background-color: #1a73e8; color: white; border: none; border-radius: 6px; font-weight: 600; cursor: pointer;">儲存設定</button>
      </div>
    </div>
  ` : '';

  const standardKeys = new Set(DOMAIN_DISPLAY_ORDER.map((d) => d.key));
  const extraDomainItems = Object.entries(m.domainEarned)
    .filter(([k, v]) => !standardKeys.has(k) && v > 0)
    .map(([k]) => ({ key: k, color: '#64748b' }));

  const domainRowsHtml = [...DOMAIN_DISPLAY_ORDER, ...extraDomainItems].map((d) => {
    const earned = m.domainEarned[d.key] || 0;
    const target = Number(graduationSettings.domainTargets[d.key] || 0);
    if ((d.key === '體育' || d.key === '社團') && earned === 0 && target === 0) return '';
    const fillPct = target > 0 ? Math.min(100, (earned / target) * 100) : (earned > 0 ? 100 : 0);
    const rightCell = target > 0
      ? `<span class="gpa-domain-val">${earned} / ${target}</span>`
      : `<button type="button" class="gpa-set-target-btn" data-quick-target="${escapeHtml(d.key)}">${earned > 0 ? `${earned} 學分 · ` : ''}設定目標</button>`;

    return `
      <div class="gpa-domain-row">
        <div class="gpa-domain-name">
          <span class="course-color-swatch" style="width: 10px; height: 10px; background-color: ${d.color};"></span>
          <span>${escapeHtml(d.key)}</span>
        </div>
        <div class="gpa-domain-bar-track">
          <div class="gpa-domain-bar-fill" style="width: ${fillPct}%; background-color: ${d.color};"></div>
        </div>
        <div style="text-align: right;">${rightCell}</div>
      </div>
    `;
  }).join('');

  const activeSem = semesters.find((s) => s.id === gpaActiveSemesterId) || semesters[0];
  const activeSemSeries = m.semesterSeries.find((s) => s.id === activeSem?.id);
  const semCourses = activeSem ? (activeSem.courses || []) : [];
  const todayStrGpa = formatDate(new Date());
  const semEndedWithUngraded = activeSem && activeSem.endDate && activeSem.endDate < todayStrGpa
    ? semCourses.filter((c) => !c.grade).length
    : 0;

  const gradeRowsHtml = semCourses.length === 0
    ? '<tr><td colspan="4" style="text-align: center; color: #787774; padding: 16px;">此學期尚無課程，請先於課程頁面新增或匯入課表。</td></tr>'
    : semCourses.map((c) => {
        const cr = c.credits !== undefined && c.credits !== '' ? Number(c.credits) : 0;
        const cat = getCourseEffectiveCategory(c);
        return `
          <tr>
            <td>
              <div style="display: flex; align-items: center; gap: 6px; font-weight: 600;">
                <span class="task-color-dot" style="background-color: ${c.color || '#34d6fe'};"></span>
                <span>${escapeHtml(c.name)}</span>
              </div>
            </td>
            <td>
              <select class="gpa-inline-cat" data-sem-id="${activeSem.id}" data-course-id="${c.id}">
                ${['系必修', '系選修', '通識', '英文', '國文', '社會實踐', '自由選修', '體育', '社團', '其他'].map((opt) =>
                  `<option value="${opt}" ${cat === opt ? 'selected' : ''}>${opt}</option>`
                ).join('')}
              </select>
            </td>
            <td>
              <input type="number" class="gpa-inline-credits" data-sem-id="${activeSem.id}" data-course-id="${c.id}" min="0" max="20" step="0.5" value="${cr}" style="width: 58px;">
            </td>
            <td>
              <select class="gpa-inline-grade" data-sem-id="${activeSem.id}" data-course-id="${c.id}">
                <option value="" ${!c.grade ? 'selected' : ''}>修課中</option>
                ${GRADE_DIST_ORDER.map((g) => `<option value="${g}" ${c.grade === g ? 'selected' : ''}>${g}</option>`).join('')}
              </select>
            </td>
          </tr>
        `;
      }).join('');

  graduationGpaBody.innerHTML = `
    <div class="gpa-dashboard">
      ${settingsHtml}

      <div class="gpa-summary-card">
        <div class="gpa-ring-wrap">
          <svg class="gpa-ring-svg" viewBox="0 0 118 118">
            <circle class="gpa-ring-track" cx="59" cy="59" r="${radius}"></circle>
            <circle class="gpa-ring-progress" cx="59" cy="59" r="${radius}"
              stroke-dasharray="${circumference.toFixed(2)}"
              stroke-dashoffset="${offset.toFixed(2)}"
              style="stroke: ${m.remainingCredits === 0 ? '#27ae60' : '#1a73e8'};"></circle>
          </svg>
          <div class="gpa-ring-center">
            <span class="gpa-ring-earned">${m.totalEarnedCredits}</span>
            <span class="gpa-ring-total">/ ${m.totalTarget}</span>
          </div>
        </div>

        <div class="gpa-summary-info">
          <div class="gpa-progress-headline">
            <span>畢業進度</span>
            <span class="gpa-progress-pct">${pctFormatted}%</span>
            <span class="gpa-progress-gap">· ${m.remainingCredits > 0 ? `還差 ${m.remainingCredits} 學分` : '🎉 已達成總學分門檻！'}</span>
            ${m.totalInProgressCredits > 0 ? `<span class="gpa-progress-gap">(修課中 ${m.totalInProgressCredits} 學分)</span>` : ''}
          </div>
          <div class="gpa-metrics-grid">
            <div>
              <div class="gpa-metric-label">整體績點</div>
              <div class="gpa-metric-val">
                <span class="gpa-metric-num">${m.overallGpa}</span>
                <span class="gpa-metric-scale">/ ${scaleText}</span>
              </div>
            </div>
            <div>
              <div class="gpa-metric-label">主修績點</div>
              <div class="gpa-metric-val">
                <span class="gpa-metric-num">${m.majorGpa}</span>
                ${m.hasMajorGrades ? `<span class="gpa-metric-scale">/ ${scaleText}</span>` : ''}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="gpa-section-card">
        <div class="gpa-section-header">
          <div class="gpa-section-title">
            <span>各領域學分</span>
            <button type="button" id="btn-inline-edit-targets" class="gpa-set-target-btn" title="編輯各領域目標學分">✏️</button>
          </div>
        </div>
        <div class="gpa-domain-list">${domainRowsHtml}</div>
      </div>

      <div class="gpa-section-card">
        <div class="gpa-section-header">
          <div class="gpa-scope-pills">
            <button type="button" class="gpa-scope-btn ${gpaChartScope === 'overall' ? 'active' : ''}" data-gpa-scope="overall">● 整體</button>
            <button type="button" class="gpa-scope-btn ${gpaChartScope === 'major' ? 'active' : ''}" data-gpa-scope="major">● 主修</button>
          </div>
          <span style="font-size: 0.78rem; color: #70757a;">${gpaChartScope === 'overall' ? '全校學期課程統計' : '系必修 / 系選修統計'}</span>
        </div>
        <div>
          <div style="font-size: 0.85rem; font-weight: 600; color: #3c4043; margin-bottom: 4px;">各學期 GPA 趨勢</div>
          ${buildGpaTrendSvg(m.semesterSeries, gpaChartScope)}
        </div>
        <div style="border-top: 1px solid #f1f3f4; padding-top: 10px;">
          <div style="font-size: 0.85rem; font-weight: 600; color: #3c4043; margin-bottom: 6px;">成績等第分佈</div>
          ${buildGradeDistHtml(gpaChartScope === 'major' ? m.majorDist : m.overallDist)}
        </div>
      </div>

      <div class="gpa-section-card">
        <div class="gpa-section-header" style="flex-wrap: wrap;">
          <div class="gpa-section-title">📝 學期成績與學分登記</div>
          <div style="display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 0.82rem; color: #1a73e8; font-weight: 600;">
              本學期 GPA：${activeSemSeries?.overallGpa !== null && activeSemSeries?.overallGpa !== undefined ? activeSemSeries.overallGpa.toFixed(2) : '—'}
            </span>
            <select id="gpa-sem-selector" style="padding: 4px 8px; border: 1px solid #dadce0; border-radius: 6px; font-size: 0.84rem;">
              ${semesters.map((s) => `<option value="${s.id}" ${s.id === activeSem?.id ? 'selected' : ''}>${escapeHtml(s.name)}</option>`).join('')}
            </select>
          </div>
        </div>
        ${semEndedWithUngraded > 0 ? `<div style="font-size: 0.82rem; color: #b45309; background-color: #fef7e0; border: 1px solid #f6e0b5; border-radius: 6px; padding: 6px 10px;">💡 此學期已結束，尚有 <b>${semEndedWithUngraded}</b> 門課未輸入成績；填入及格成績後即會自動計入畢業學分與 GPA！</div>` : ''}
        <div class="gpa-grade-table-wrap">
          <table class="gpa-grade-table">
            <thead>
              <tr>
                <th>課程名稱</th>
                <th>領域</th>
                <th>學分</th>
                <th>學期成績</th>
              </tr>
            </thead>
            <tbody>${gradeRowsHtml}</tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  const saveSettingsBtn = document.getElementById('btn-save-gpa-settings');
  if (saveSettingsBtn) {
    saveSettingsBtn.addEventListener('click', () => {
      const totVal = parseInt(document.getElementById('gpa-set-total-credits')?.value || '128', 10);
      const scaleVal = parseFloat(document.getElementById('gpa-set-scale')?.value || '4.3');
      graduationSettings.totalCredits = Math.max(1, totVal || 128);
      graduationSettings.gpaScale = scaleVal === 4.0 ? 4.0 : 4.3;
      graduationGpaBody.querySelectorAll('.gpa-domain-target-input').forEach((inp) => {
        const dom = inp.getAttribute('data-domain');
        graduationSettings.domainTargets[dom] = Math.max(0, parseInt(inp.value || '0', 10) || 0);
      });
      showGpaSettingsPanel = false;
      saveAllDataToFirebase();
      renderGraduationGpaDashboard();
    });
  }

  const inlineEditTargetsBtn = document.getElementById('btn-inline-edit-targets');
  if (inlineEditTargetsBtn) {
    inlineEditTargetsBtn.addEventListener('click', () => {
      showGpaSettingsPanel = !showGpaSettingsPanel;
      renderGraduationGpaDashboard();
    });
  }

  graduationGpaBody.querySelectorAll('[data-quick-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dom = btn.getAttribute('data-quick-target');
      const curVal = Number(graduationSettings.domainTargets[dom] || 0);
      const input = prompt(`請設定「${dom}」畢業目標學分數（輸入 0 表示暫不設定）：`, String(curVal));
      if (input === null) return;
      const num = Math.max(0, parseInt(input, 10) || 0);
      graduationSettings.domainTargets[dom] = num;
      saveAllDataToFirebase();
      renderGraduationGpaDashboard();
    });
  });

  graduationGpaBody.querySelectorAll('[data-gpa-scope]').forEach((btn) => {
    btn.addEventListener('click', () => {
      gpaChartScope = btn.getAttribute('data-gpa-scope');
      renderGraduationGpaDashboard();
    });
  });

  const semSelector = document.getElementById('gpa-sem-selector');
  if (semSelector) {
    semSelector.addEventListener('change', () => {
      gpaActiveSemesterId = semSelector.value;
      renderGraduationGpaDashboard();
    });
  }

  const updateInlineCourseField = (el, field, val) => {
    const semId = el.getAttribute('data-sem-id');
    const cId = el.getAttribute('data-course-id');
    const sem = semesters.find((s) => s.id === semId);
    const course = sem?.courses?.find((c) => c.id === cId);
    if (!course) return;
    course[field] = val;
    if (field === 'category') {
      const preset = COURSE_COLOR_PRESETS.find((p) => p.category === val);
      if (preset) course.color = preset.hex;
    }
    saveAllDataToFirebase();
    renderCourseView();
    renderGraduationGpaDashboard();
  };

  graduationGpaBody.querySelectorAll('.gpa-inline-grade').forEach((sel) => {
    sel.addEventListener('change', () => updateInlineCourseField(sel, 'grade', sel.value));
  });
  graduationGpaBody.querySelectorAll('.gpa-inline-credits').forEach((inp) => {
    inp.addEventListener('change', () => updateInlineCourseField(inp, 'credits', Math.max(0, Number(inp.value) || 0)));
  });
  graduationGpaBody.querySelectorAll('.gpa-inline-cat').forEach((sel) => {
    sel.addEventListener('change', () => updateInlineCourseField(sel, 'category', sel.value));
  });
}

if (openGraduationGpaBtn) {
  openGraduationGpaBtn.addEventListener('click', () => {
    showGpaSettingsPanel = false;
    gpaActiveSemesterId = selectedSemesterId;
    renderGraduationGpaDashboard();
    if (graduationGpaModal) graduationGpaModal.style.display = 'flex';
  });
}
if (closeGraduationGpaModalBtn) {
  closeGraduationGpaModalBtn.addEventListener('click', () => {
    if (graduationGpaModal) graduationGpaModal.style.display = 'none';
  });
}
if (toggleGpaSettingsBtn) {
  toggleGpaSettingsBtn.addEventListener('click', () => {
    showGpaSettingsPanel = !showGpaSettingsPanel;
    renderGraduationGpaDashboard();
  });
}

// ---------- 智慧課表匯入 & 自動配對種類/RGB 顏色 ----------
const PERIOD_TIME_TABLE = {
  '1': ['08:10', '09:00'],
  '2': ['09:10', '10:00'],
  '3': ['10:20', '11:10'],
  '4': ['11:20', '12:10'],
  'N': ['12:20', '13:10'],
  '5': ['13:20', '14:10'],
  '6': ['14:20', '15:10'],
  '7': ['15:30', '16:20'],
  '8': ['16:30', '17:20'],
  '9': ['17:30', '18:20'],
  '10': ['18:25', '19:15'],
  '11': ['19:20', '20:10'],
  '12': ['20:15', '21:05'],
  '13': ['21:10', '22:00'],
  'A': ['18:25', '19:15'],
  'B': ['19:20', '20:10'],
  'C': ['20:15', '21:05'],
  'D': ['21:10', '22:00']
};

function classifyCourseCategoryAndColor(rawLine, courseName) {
  const combined = `${rawLine || ''} ${courseName || ''}`;

  if (/體育|游泳|羽球|籃球|排球|網球|桌球|瑜珈|健身|體適能|球類|慢跑|防身術|高爾夫|\bPE\b/i.test(combined)) {
    return { category: '體育', color: '#9e9e9e' };
  }
  if (/英文|英語|English|TOEIC|IELTS|英語聽講|英語口說|職場英文|商用英文/i.test(combined)) {
    return { category: '英文', color: '#ffaf64' };
  }
  if (/社團|社課|系學會|熱舞|吉他社|管樂|合唱|攝影社|志工社|\bClub\b/i.test(combined)) {
    return { category: '社團', color: '#e8b8ff' };
  }
  if (/通識|人文藝術|博雅|自然科學|社會科學|公民與社會|哲學|心理學|美學|藝術欣賞|核心通識/i.test(combined)) {
    return { category: '通識', color: '#ffb6c1' };
  }
  if (/大學國文|國文|文學與創作|應用文/i.test(combined)) {
    return { category: '國文', color: '#fae66e' };
  }
  if (/社會實踐|服務學習|\bUSR\b/i.test(combined)) {
    return { category: '社會實踐', color: EXTRA_CATEGORY_COLORS['社會實踐'] };
  }
  if (/系必修|專業必修|共同必修|必修/.test(combined)) {
    return { category: '系必修', color: '#34d6fe' };
  }
  if (/自由選修/.test(combined)) {
    return { category: '自由選修', color: EXTRA_CATEGORY_COLORS['自由選修'] };
  }
  if (/系選修|專業選修|選修/.test(combined)) {
    return { category: '系選修', color: '#7de173' };
  }
  if (/微積分|經濟學|會計學|統計學|管理學|線性代數|計算機概論|程式設計|資料結構|作業系統|演算法|行銷管理|財務管理|組織行為|作業管理|資料庫|企業倫理/.test(courseName || '')) {
    return { category: '系必修', color: '#34d6fe' };
  }
  return { category: '系選修', color: '#7de173' };
}

function periodRangeToTime(pStart, pEnd) {
  const s = PERIOD_TIME_TABLE[String(pStart).toUpperCase()] || ['09:00', '10:00'];
  const e = PERIOD_TIME_TABLE[String(pEnd || pStart).toUpperCase()] || s;
  return { startTime: s[0], endTime: e[1] };
}

function extractDayTimeSlots(text) {
  const slots = [];
  const dayCharMap = { '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, 'M': 1, 'T': 2, 'W': 3, 'R': 4, 'F': 5 };

  // 1. 偵測如 "週一 13:20-16:20" / "星期二 09:10~12:00"
  const explicitTimeRegex = /(?:星期|週|周|\()([一二三四五])\)?[\s,，:：]*(\d{1,2}:\d{2})\s*[-~～至]\s*(\d{1,2}:\d{2})/g;
  let m;
  while ((m = explicitTimeRegex.exec(text)) !== null) {
    slots.push({
      dayOfWeek: dayCharMap[m[1]],
      startTime: m[2].padStart(5, '0'),
      endTime: m[3].padStart(5, '0'),
      matched: m[0]
    });
  }
  if (slots.length > 0) return slots;

  // 2. 偵測節次碼如 "M5-M7" / "M5,M6,M7" / "T1-T2" / "W3,W4"
  const codeSeqRegex = /\b([MTWRF])(1[0-3]|[1-9NABCD])(?:\s*[-~,，]\s*\1?(1[0-3]|[1-9NABCD]))+\b|\b([MTWRF])(1[0-3]|[1-9NABCD])\b/gi;
  while ((m = codeSeqRegex.exec(text)) !== null) {
    const token = m[0].toUpperCase();
    const dow = dayCharMap[token[0]];
    const parts = token.match(/(1[0-3]|[1-9NABCD])/g) || [];
    if (dow && parts.length > 0) {
      const { startTime, endTime } = periodRangeToTime(parts[0], parts[parts.length - 1]);
      slots.push({ dayOfWeek: dow, startTime, endTime, matched: m[0] });
    }
  }
  if (slots.length > 0) return slots;

  // 3. 偵測中文星期 + 節次如 "(一)5-7" / "週四 5,6節" / "星期三 第3-4節"
  const zhPeriodRegex = /(?:星期|週|周|\()([一二三四五])\)?[\s,，:：]*第?\s*(1[0-3]|[1-9NABCD])(?:\s*[-~,，、~至]\s*(1[0-3]|[1-9NABCD]))*\s*節?/gi;
  while ((m = zhPeriodRegex.exec(text)) !== null) {
    const dow = dayCharMap[m[1]];
    const nums = m[0].replace(/^(?:星期|週|周|\()[一二三四五]\)?/, '').match(/(1[0-3]|[1-9NABCD])/gi) || [];
    if (dow && nums.length > 0) {
      const { startTime, endTime } = periodRangeToTime(nums[0], nums[nums.length - 1]);
      slots.push({ dayOfWeek: dow, startTime, endTime, matched: m[0] });
    }
  }
  if (slots.length > 0) return slots;

  // 4. 單獨偵測 "星期X" + 獨立時間範圍 "HH:MM-HH:MM"
  const standaloneDay = text.match(/(?:星期|週|周|\b)([一二三四五])\b|(?:^|[\s,])([1-5])(?:$|[\s,])/);
  const standaloneTime = text.match(/(\d{1,2}:\d{2})\s*[-~～至]\s*(\d{1,2}:\d{2})/);
  if (standaloneTime) {
    const dow = standaloneDay ? (dayCharMap[standaloneDay[1]] || Number(standaloneDay[2]) || 1) : 1;
    slots.push({
      dayOfWeek: dow,
      startTime: standaloneTime[1].padStart(5, '0'),
      endTime: standaloneTime[2].padStart(5, '0'),
      matched: standaloneTime[0]
    });
  }

  return slots;
}

function parseTimetableText(rawText) {
  const lines = String(rawText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const parsed = [];

  lines.forEach((line) => {
    // 跳過標題行
    if (/^(課程名稱|科目名稱|課名|Course)/i.test(line)) return;

    const cols = line.includes('\t')
      ? line.split('\t').map((s) => s.trim())
      : (line.includes(',') || line.includes('，')
          ? line.split(/[,，]/).map((s) => s.trim())
          : null);

    let courseName = '';
    let location = '';
    let credits = null;
    let slots = extractDayTimeSlots(line);

    if (cols && cols.length >= 2) {
      courseName = cols[0].replace(/^["']|["']$/g, '').trim();
      for (let i = 1; i < cols.length; i++) {
        const cell = cols[i];
        if (!cell) continue;
        if (/^(\d+(?:\.\d+)?)\s*學分?$/.test(cell)) {
          credits = parseFloat(cell);
        } else if (credits === null && /^[0-6](?:\.[05])?$/.test(cell) && i >= 3) {
          credits = parseFloat(cell);
        } else if (/^[A-Za-z]{1,4}-?\d{2,4}(?:-\d+)?$|[館樓室場中心]/.test(cell) && !/\d{1,2}:\d{2}/.test(cell)) {
          location = cell;
        }
      }
      // 若前段找不到時段，檢查單欄數字星期 + 獨立時間欄
      if (slots.length === 0) {
        const dayCol = cols.find((c) => /^(?:星期|週|周)?[一二三四五]$|^[1-5]$/.test(c));
        const timeCol = cols.find((c) => /\d{1,2}:\d{2}\s*[-~～至]\s*\d{1,2}:\d{2}/.test(c));
        const dayMap = { '一': 1, '二': 2, '三': 3, '四': 4, '五': 5 };
        if (dayCol && timeCol) {
          const tm = timeCol.match(/(\d{1,2}:\d{2})\s*[-~～至]\s*(\d{1,2}:\d{2})/);
          const dChar = dayCol.replace(/星期|週|周/g, '');
          slots = [{
            dayOfWeek: dayMap[dChar] || Number(dChar) || 1,
            startTime: tm[1].padStart(5, '0'),
            endTime: tm[2].padStart(5, '0')
          }];
        }
      }
    } else {
      // 自由文字行解析
      let working = line;
      const crMatch = working.match(/(\d+(?:\.\d+)?)\s*學分/);
      if (crMatch) {
        credits = parseFloat(crMatch[1]);
        working = working.replace(crMatch[0], ' ');
      }
      const locMatch = working.match(/\b[A-Za-z]{1,3}\d?-\d{3}(?:-\d+)?\b|[\u4e00-\u9fa5]{1,6}(?:體育館|活動中心|教學大樓|綜合大樓|操場|教室)/);
      if (locMatch) {
        location = locMatch[0];
        working = working.replace(locMatch[0], ' ');
      }
      slots.forEach((s) => {
        if (s.matched) working = working.replace(s.matched, ' ');
      });
      working = working.replace(/系必修|系選修|專業必修|專業選修|核心通識|通識|英文|體育|社團|必修|選修/g, ' ');
      courseName = working.replace(/\s+/g, ' ').trim();
    }

    if (!courseName) return;
    if (slots.length === 0) {
      slots = [{ dayOfWeek: 1, startTime: '09:00', endTime: '10:50' }];
    }

    const { category, color } = classifyCourseCategoryAndColor(line, courseName);
    const defaultCr = credits !== null ? credits : (category === '體育' || category === '社團' ? 0 : 2);

    slots.forEach((slot, idx) => {
      parsed.push({
        checked: true,
        name: courseName,
        dayOfWeek: slot.dayOfWeek,
        startTime: slot.startTime,
        endTime: slot.endTime,
        location: location,
        credits: idx === 0 ? defaultCr : 0, // 同一門課多時段僅首時段計入學分避免重複
        category,
        color
      });
    });
  });

  return parsed;
}

function renderImportPreviewTable() {
  if (!importPreviewSection || !importPreviewTbody) return;
  if (pendingImportedCourses.length === 0) {
    importPreviewSection.style.display = 'block';
    if (importPreviewSummary) importPreviewSummary.textContent = '⚠️ 未解析到有效課程，請檢查格式或點擊「載入範例文字」參考。';
    importPreviewTbody.innerHTML = '';
    return;
  }

  importPreviewSection.style.display = 'block';
  if (importPreviewSummary) {
    importPreviewSummary.textContent = `已解析 ${pendingImportedCourses.length} 筆時段，請確認自動配對的種類與顏色：`;
  }

  importPreviewTbody.innerHTML = '';
  const dayOpts = [
    { v: 1, t: '週一' }, { v: 2, t: '週二' }, { v: 3, t: '週三' }, { v: 4, t: '週四' }, { v: 5, t: '週五' }
  ];
  const catOpts = ['系必修', '通識', '系選修', '英文', '體育', '社團', '國文', '社會實踐', '自由選修', '其他'];

  pendingImportedCourses.forEach((item, idx) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><input type="checkbox" class="imp-check" data-idx="${idx}" ${item.checked ? 'checked' : ''}></td>
      <td><input type="text" class="imp-name" data-idx="${idx}" value="${escapeHtml(item.name)}" style="width: 120px;"></td>
      <td>
        <select class="imp-dow" data-idx="${idx}">
          ${dayOpts.map((d) => `<option value="${d.v}" ${Number(item.dayOfWeek) === d.v ? 'selected' : ''}>${d.t}</option>`).join('')}
        </select>
      </td>
      <td style="white-space: nowrap;">
        <input type="text" class="imp-start" data-idx="${idx}" value="${escapeHtml(item.startTime)}" style="width: 52px; text-align: center;">
        <span>-</span>
        <input type="text" class="imp-end" data-idx="${idx}" value="${escapeHtml(item.endTime)}" style="width: 52px; text-align: center;">
      </td>
      <td><input type="text" class="imp-loc" data-idx="${idx}" value="${escapeHtml(item.location)}" style="width: 72px;"></td>
      <td><input type="number" class="imp-cr" data-idx="${idx}" min="0" max="20" step="0.5" value="${item.credits}" style="width: 48px;"></td>
      <td>
        <div style="display: flex; align-items: center; gap: 6px;">
          <span class="course-color-swatch imp-swatch-${idx}" style="background-color: ${item.color};"></span>
          <select class="imp-cat" data-idx="${idx}">
            ${catOpts.map((c) => `<option value="${c}" ${item.category === c ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
        </div>
      </td>
    `;
    importPreviewTbody.appendChild(tr);
  });

  importPreviewTbody.querySelectorAll('.imp-check').forEach((el) => {
    el.addEventListener('change', () => { pendingImportedCourses[Number(el.dataset.idx)].checked = el.checked; });
  });
  importPreviewTbody.querySelectorAll('.imp-name').forEach((el) => {
    el.addEventListener('change', () => { pendingImportedCourses[Number(el.dataset.idx)].name = el.value.trim(); });
  });
  importPreviewTbody.querySelectorAll('.imp-dow').forEach((el) => {
    el.addEventListener('change', () => { pendingImportedCourses[Number(el.dataset.idx)].dayOfWeek = Number(el.value); });
  });
  importPreviewTbody.querySelectorAll('.imp-start').forEach((el) => {
    el.addEventListener('change', () => { pendingImportedCourses[Number(el.dataset.idx)].startTime = el.value.trim(); });
  });
  importPreviewTbody.querySelectorAll('.imp-end').forEach((el) => {
    el.addEventListener('change', () => { pendingImportedCourses[Number(el.dataset.idx)].endTime = el.value.trim(); });
  });
  importPreviewTbody.querySelectorAll('.imp-loc').forEach((el) => {
    el.addEventListener('change', () => { pendingImportedCourses[Number(el.dataset.idx)].location = el.value.trim(); });
  });
  importPreviewTbody.querySelectorAll('.imp-cr').forEach((el) => {
    el.addEventListener('change', () => { pendingImportedCourses[Number(el.dataset.idx)].credits = Math.max(0, Number(el.value) || 0); });
  });
  importPreviewTbody.querySelectorAll('.imp-cat').forEach((el) => {
    el.addEventListener('change', () => {
      const idx = Number(el.dataset.idx);
      const newCat = el.value;
      const newColor = getDefaultColorForCategory(newCat);
      pendingImportedCourses[idx].category = newCat;
      pendingImportedCourses[idx].color = newColor;
      const swatch = importPreviewTbody.querySelector(`.imp-swatch-${idx}`);
      if (swatch) swatch.style.backgroundColor = newColor;
    });
  });
}

if (openImportTimetableBtn) {
  openImportTimetableBtn.addEventListener('click', () => {
    pendingImportedCourses = [];
    if (importPreviewSection) importPreviewSection.style.display = 'none';
    if (importTimetableModal) importTimetableModal.style.display = 'flex';
  });
}
if (closeImportTimetableModalBtn) {
  closeImportTimetableModalBtn.addEventListener('click', () => {
    if (importTimetableModal) importTimetableModal.style.display = 'none';
  });
}
if (btnLoadImportSample) {
  btnLoadImportSample.addEventListener('click', () => {
    if (!importTimetableTextarea) return;
    importTimetableTextarea.value = [
      '經濟學 (上), 週一, 13:20-16:20, IB-409-1, 3, 系必修',
      '資料庫管理, 週二, M3-M4, TR-312, 3, 系選修',
      '大一英文, 週三, 10:20-12:10, T4-201, 2, 英文',
      '電影藝術與生活, 週四, 5-6節, IB-201, 2, 通識',
      '羽球初級, 週五, 15:30-17:20, 體育館, 0, 體育',
      '吉他社社課, 週三, 18:25-20:10, 活動中心, 0, 社團'
    ].join('\n');
  });
}
if (btnDownloadImportCsv) {
  btnDownloadImportCsv.addEventListener('click', () => {
    const csvRows = [
      '課程名稱,星期,時間,地點,學分,種類',
      '經濟學 (上),週一,13:20-16:20,IB-409-1,3,系必修',
      '資料庫管理,週二,09:10-12:00,TR-312,3,系選修',
      '大一英文,週三,10:20-12:10,T4-201,2,英文',
      '生活美學,週四,13:20-15:10,IB-201,2,通識',
      '羽球初級,週五,15:30-17:20,體育館,0,體育',
      '吉他社社課,週三,18:25-20:10,活動中心,0,社團'
    ];
    const blob = new Blob(['\uFEFF' + csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '課表匯入範本.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });
}
if (importTimetableFile) {
  importTimetableFile.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (importTimetableTextarea) importTimetableTextarea.value = String(reader.result || '');
      pendingImportedCourses = parseTimetableText(importTimetableTextarea?.value || '');
      renderImportPreviewTable();
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  });
}
if (btnParseTimetable) {
  btnParseTimetable.addEventListener('click', () => {
    const text = importTimetableTextarea ? importTimetableTextarea.value : '';
    pendingImportedCourses = parseTimetableText(text);
    renderImportPreviewTable();
  });
}
if (btnConfirmImportTimetable) {
  btnConfirmImportTimetable.addEventListener('click', () => {
    const curSem = getCurrentSemester();
    if (!curSem) return;
    const selectedItems = pendingImportedCourses.filter((item) => item.checked && item.name);
    if (selectedItems.length === 0) {
      alert('請至少勾選一門有效課程進行匯入！');
      return;
    }

    if (importClearExistingCheckbox && importClearExistingCheckbox.checked) {
      curSem.courses = [];
    } else if (!curSem.courses) {
      curSem.courses = [];
    }

    const baseTs = Date.now();
    selectedItems.forEach((item, idx) => {
      curSem.courses.push({
        id: `course_${baseTs}_${idx}`,
        name: item.name,
        location: item.location || '',
        dayOfWeek: Number(item.dayOfWeek) || 1,
        startTime: item.startTime || '09:00',
        endTime: item.endTime || '10:50',
        color: item.color || getDefaultColorForCategory(item.category),
        credits: Number(item.credits) || 0,
        grade: '',
        category: item.category || '系必修'
      });
    });

    curSem.courses.sort((a, b) => (a.startTime || '00:00').localeCompare(b.startTime || '00:00'));
    saveAllDataToFirebase();
    if (importTimetableModal) importTimetableModal.style.display = 'none';
    renderCourseView();
    alert(`已成功匯入 ${selectedItems.length} 筆課程時段至「${curSem.name}」！`);
  });
}
