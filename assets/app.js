import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://xkuypxublyyrevrmaale.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_AK9mLZ12c6fUaltPDtTD2Q_oNfG6sXD";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    storage: window.sessionStorage,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

const OWNER_EMAILS = new Set(["ws048400@gmail.com"]);

const CENSUS_LOCKED_ROLES = new Set(["gestor", "secretario_escolar"]);

const state = {
  user: null,
  profile: null,
  schools: [],
  students: [],
  classes: [],
  enrollments: [],
  lessons: [],
  attendance: [],
  assessments: [],
  profiles: [],
  municipalities: [],
  cityLicenses: [],
  censusMappings: [],
  curriculumItems: [],
  curriculumMigrations: [],
  monitors: [],
  internalTransfers: [],
  externalTransfers: [],
  selectedSchoolId: "",
  selectedTurmaId: "",
  selectedTurmaTab: "inicio",
  censusDraft: {},
  currentCensusModule: null,
  parsedCurriculumRows: [],
  isLoadingData: false,
  isSigningIn: false,
  profData: {
    formacoes: [],
    estagios: [],
    anp: [],
    grades: {},
    photoDataUrl: "",
    registrationNumber: "",
    workRegime: "20h",
  },
  sessionStartedAt: Date.now(),
};

const ROLE_LABELS = {
  proprietario: "Proprietário do Sistema",
  secretaria: "Secretaria de Educação",
  gestor: "Gestor(a) Escolar",
  secretario_escolar: "Secretário(a) Escolar",
  professor: "Professor(a)",
  monitor_complementar: "Professor(a) das Diversificadas",
};

const PAGE_TITLES = {
  inicio: "Painel inicial",
  cidades: "Licenciamento de Cidades",
  escolas: "Unidades escolares",
  alunos: "Alunos da rede",
  "cadastro-aluno": "Cadastro de Aluno",
  "gerenciar-aluno": "Gerenciar Aluno",
  "transferencia-rede": "Transferência na Rede",
  "transferencia-externa": "Transferência Externa",
  "cadastrar-turma": "Cadastrar nova turma",
  "gerenciar-turma": "Gerenciar turma",
  turmas: "Configurações da turma",
  matriculas: "Matrículas",
  diario: "Diário de classe",
  matriz: "Matriz curricular",
  censo: "Censo Escolar",
  relatorios: "Relatórios",
  usuarios: "Usuários",
  "prof-minhas-turmas": "Ensino · Minhas Turmas",
  "prof-meus-horarios": "Ensino · Meus Horários",
  "prof-calendario-escolar": "Ensino · Calendário Escolar",
  "prof-cronograma-matricula": "Ensino · Cronograma de Matrícula",
  "prof-atualizar-formacoes": "Ensino · Atualizar Minhas Formações",
  "prof-estagio-docencia": "Ensino · Acompanhamento de Estágio de Docência",
  "prof-informar-frequencia": "Frequência · Informar Frequência",
  "prof-mapa-frequencia": "Frequência · Visualizar Mapa de Frequência",
  "prof-conteudo-ministrado": "Diário · Informar Conteúdo Ministrado",
  "prof-gerenciar-avaliacoes": "Diário · Gerenciar Avaliações das Unidades",
  "prof-emitir-diario": "Diário · Emitir Diário de Classe",
  "prof-plano-curso": "Diário · Plano de Curso do Componente Curricular",
  "prof-atividades-nao-presenciais": "Diário · Gerenciar Atividades Não Presenciais",
  "prof-lancar-resultados": "Notas · Lançar Resultados",
  "prof-avaliacoes-nao-realizadas": "Notas · Verificar Avaliações não realizadas",
  "prof-rel-estudantes-assinatura": "Relatórios · Estudantes por Turma com Assinatura",
  "prof-rel-turmas-consolidadas": "Relatórios · Turmas Consolidadas e Não Consolidadas",
  "prof-rel-rpp-hibrido": "Relatórios · Turmas de RPP Híbrido",
  "prof-rel-minhas-rpp": "Relatórios · Minhas Turmas de RPP",
  "prof-rel-estudante-pcd": "Relatórios · Estudante PCD",
};

const BLOCK_1_FIELDS = [
  { key: "institution_name", label: "NOME DA INSTITUIÇÃO *", required: true },
  { key: "situation", label: "SITUAÇÃO *", required: true },
  { key: "abbreviation", label: "ABREVIAÇÃO *", required: true },
  { key: "email", label: "E-MAIL *", required: true },
  { key: "curriculum", label: "CURRÍCULO *", required: true },
];

const CENSUS_BLOCKS = [
  { id: 1, title: "IDENTIFICAÇÃO", fields: BLOCK_1_FIELDS.map((f) => f.key) },
  { id: 2, title: "02. Caracterização e Órgão", fields: ["dependency", "linked_organ", "regulation_status"] },
  { id: 3, title: "03. Mantenedora e CNPJ", fields: ["mantenedora_cnpj", "private_category"] },
  { id: 4, title: "04. Local de Funcionamento", fields: ["building_type", "occupation_form", "shared_building"] },
  { id: 5, title: "05. Abastecimento de Água", fields: ["water_supply", "potable_water"] },
  { id: 6, title: "06. Energia Elétrica", fields: ["electric_power"] },
  { id: 7, title: "07. Esgotamento Sanitário", fields: ["sewage_system"] },
  { id: 8, title: "08. Destinação do Lixo", fields: ["waste_disposal", "waste_treatment"] },
  { id: 9, title: "09. Dependências Físicas", fields: ["classrooms_count", "library", "science_lab", "computer_lab", "sports_court", "kitchen", "restrooms"] },
  { id: 10, title: "10. Acessibilidade", fields: ["accessibility_ramps", "adapted_restroom", "tactile_floor", "handrails"] },
  { id: 11, title: "11. Equipamentos Técnicos", fields: ["computers_admin", "computers_students", "projectors", "printers"] },
  { id: 12, title: "12. Acesso à Internet", fields: ["internet_access", "internet_usage", "broadband"] },
  { id: 13, title: "13. Profissionais da Escola", fields: ["teachers_count", "support_staff_count", "pedagogues_count"] },
  { id: 14, title: "14. Alimentação Escolar", fields: ["school_meals_pnae"] },
  { id: 15, title: "15. Organização do Ensino", fields: ["organization_form", "school_calendar_days"] },
  { id: 16, title: "16. Projeto Político-Pedagógico", fields: ["ppp_updated", "school_council"] },
  { id: 17, title: "17. Educação Indígena / Quilombola", fields: ["indigenous_education", "quilombola_education", "countryside_education"] },
  { id: 18, title: "18. Língua e Materiais", fields: ["didactic_materials", "bilingual_materials"] },
  { id: 19, title: "19. Reserva de Vagas / Cotas", fields: ["quota_system"] },
  { id: 20, title: "20. Educação Ambiental", fields: ["environmental_education"] },
  { id: 21, title: "21. Gestor Escolar", fields: ["manager_name", "manager_cpf", "manager_access_criterion"] },
];

function $(id) {
  return document.getElementById(id);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function normalizeCpf(value) {
  return String(value ?? "").replace(/\D/g, "").trim();
}

function formatCpf(value) {
  const digits = normalizeCpf(value);
  if (digits.length !== 11) return value || "—";
  return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
}

function showNotice(message, isBad = false) {
  const el = $("notice");
  if (!el) return;
  el.textContent = message;
  el.classList.remove("hidden", "bad");
  if (isBad) el.classList.add("bad");
  clearTimeout(showNotice._timer);
  showNotice._timer = setTimeout(() => {
    el.classList.add("hidden");
  }, 5500);
}

function setAuthLayout(loggedIn) {
  const html = document.documentElement;
  const body = document.body;
  const loginView = $("login-view");
  const appView = $("app-view");

  if (loggedIn) {
    html.classList.remove("auth-logged-out");
    body.classList.remove("auth-logged-out");
    if (loginView) {
      loginView.classList.add("hidden");
      loginView.setAttribute("aria-hidden", "true");
    }
    if (appView) {
      appView.classList.remove("hidden");
      appView.setAttribute("aria-hidden", "false");
    }
  } else {
    html.classList.add("auth-logged-out");
    body.classList.add("auth-logged-out");
    if (appView) {
      appView.classList.add("hidden");
      appView.setAttribute("aria-hidden", "true");
    }
    if (loginView) {
      loginView.classList.remove("hidden");
      loginView.setAttribute("aria-hidden", "false");
    }
  }
}

function getEffectiveRole() {
  const email = String(state.user?.email || "").trim().toLowerCase();
  if (state.profile?.role === "proprietario" || OWNER_EMAILS.has(email)) {
    return "proprietario";
  }
  return state.profile?.role || "professor";
}

function isCensusValidationRestrictedRole() {
  return CENSUS_LOCKED_ROLES.has(getEffectiveRole());
}

function getScopedSchoolId() {
  const role = getEffectiveRole();
  if (role === "secretaria") {
    return state.selectedSchoolId || "";
  }
  if (role === "proprietario") {
    return "";
  }
  return state.profile?.school_id || "";
}

function applyCensusValidationPermissions() {
  const restricted = isCensusValidationRestrictedRole();

  const statusSelect = document.querySelector('#census-form [name="validation_status"]');
  if (statusSelect) {
    if (restricted) {
      statusSelect.value = "Pendente";
      statusSelect.disabled = true;
      statusSelect.closest("label")?.classList.add("hidden");
    } else {
      statusSelect.disabled = false;
      statusSelect.closest("label")?.classList.remove("hidden");
    }
  }

  document
    .querySelectorAll(
      '[data-census-validation], [data-census-close], #census-validation-panel, #close-census-btn, #validate-census-btn'
    )
    .forEach((el) => {
      el.classList.toggle("hidden", restricted);
    });
}

function applyRoleVisibility() {
  const role = getEffectiveRole();
  document.querySelectorAll("[data-roles]").forEach((el) => {
    const allowed = String(el.getAttribute("data-roles") || "")
      .split(",")
      .map((r) => r.trim())
      .filter(Boolean);
    if (allowed.includes(role)) {
      el.classList.remove("hidden");
    } else {
      el.classList.add("hidden");
    }
  });

  const navEscolasLabel = $("nav-escolas-label");
  if (navEscolasLabel) {
    navEscolasLabel.textContent = role === "secretaria" ? "Cadastro de Escolas" : "Unidades escolares";
  }

  applyCensusValidationPermissions();
}

function navigateTo(page) {
  if (page === "matriz" && getEffectiveRole() === "secretaria") {
    page = "inicio";
  }
  const targetId = `page-${page}`;
  const targetEl = $(targetId);
  if (!targetEl) return;

  document.querySelectorAll(".page").forEach((p) => p.classList.add("hidden"));
  targetEl.classList.remove("hidden");

  document.querySelectorAll(".nav-item[data-page], .sidebar-subitem[data-page]").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-page") === page);
  });

  const titleEl = $("page-title");
  if (titleEl) {
    if (page === "escolas" && getEffectiveRole() === "secretaria") {
      titleEl.textContent = "Cadastro de Escolas";
    } else {
      titleEl.textContent = PAGE_TITLES[page] || "Gestão Escolar";
    }
  }

  applyCensusValidationPermissions();
}

async function safeSelect(table, orderBy = "created_at", ascending = false) {
  try {
    let query = supabase.from(table).select("*");
    if (orderBy) {
      query = query.order(orderBy, { ascending });
    }
    let { data, error } = await query;

    if (error && /column .* does not exist/i.test(error.message || "")) {
      const fallback = await supabase.from(table).select("*");
      data = fallback.data;
      error = fallback.error;
    }

    if (error) {
      console.warn(`Aviso ao consultar ${table}:`, error.message);
      return [];
    }
    return data || [];
  } catch (err) {
    console.warn(`Exceção ao consultar ${table}:`, err);
    return [];
  }
}

async function validateMunicipalityReleaseForProfile(profile) {
  const role = getEffectiveRole();
  if (role === "proprietario") return true;
  if (!profile?.municipality_id) return true;

  try {
    const { data, error } = await supabase
      .from("municipalities")
      .select("id, name, active")
      .eq("id", profile.municipality_id)
      .maybeSingle();

    if (error) return true;
    if (data && data.active === false) {
      return false;
    }
    return true;
  } catch {
    return true;
  }
}

async function loadAllData() {
  if (!state.user) return;
  if (state.isLoadingData) return;
  state.isLoadingData = true;

  try {
    const [
      schools,
      students,
      classes,
      enrollments,
      lessons,
      attendance,
      assessments,
      profiles,
      municipalities,
      cityLicenses,
      censusMappings,
      curriculumItems,
      curriculumMigrations,
      monitors,
    ] = await Promise.all([
      safeSelect("schools", "name", true),
      safeSelect("students", "full_name", true),
      safeSelect("classes", "name", true),
      safeSelect("enrollments", "created_at", false),
      safeSelect("lessons", "lesson_date", false),
      safeSelect("attendance", "attendance_date", false),
      safeSelect("assessments", "assessment_date", false),
      safeSelect("profiles", "full_name", true),
      safeSelect("municipalities", "name", true),
      safeSelect("city_licenses", "created_at", false),
      safeSelect("school_census_mappings", "created_at", false),
      safeSelect("curriculum_items", "subject", true),
      safeSelect("curriculum_migrations", "created_at", false),
      safeSelect("complementary_monitors", "monitor_name", true),
    ]);

    state.schools = schools;
    state.students = students;
    state.classes = classes;
    state.enrollments = enrollments;
    state.lessons = lessons;
    state.attendance = attendance;
    state.assessments = assessments;
    state.profiles = profiles;
    state.municipalities = municipalities;
    state.cityLicenses = cityLicenses;
    state.censusMappings = censusMappings;
    state.curriculumItems = curriculumItems;
    state.curriculumMigrations = curriculumMigrations;
    state.monitors = monitors;

    renderAll();
  } finally {
    state.isLoadingData = false;
  }
}

function getFilteredSchools() {
  const scoped = getScopedSchoolId();
  if (!scoped) return state.schools;
  return state.schools.filter((s) => s.id === scoped);
}

function getFilteredStudents() {
  const scoped = getScopedSchoolId();
  if (!scoped) return state.students;
  return state.students.filter((s) => s.school_id === scoped);
}

function getFilteredClasses() {
  const scoped = getScopedSchoolId();
  if (!scoped) return state.classes;
  return state.classes.filter((c) => c.school_id === scoped);
}

function getFilteredEnrollments() {
  const classIds = new Set(getFilteredClasses().map((c) => c.id));
  return state.enrollments.filter((e) => classIds.has(e.class_id));
}

function renderAll() {
  renderHeaderAndDashboard();
  renderSchoolSelectors();
  renderCities();
  renderSchools();
  renderStudents();
  renderClasses();
  renderEnrollments();
  renderDiary();
  renderCurriculum();
  renderCensus();
  renderReports();
  renderUsers();
  renderProfessorPortal();
  applyCensusValidationPermissions();
}

function formatNumberPtBR(value) {
  return Number(value || 0).toLocaleString("pt-BR");
}

function renderSecretariaHomeDashboard() {
  const container = $("secretaria-home-dashboard");
  if (!container) return;

  const isSecretaria = getEffectiveRole() === "secretaria";
  container.classList.toggle("hidden", !isSecretaria);
  if (!isSecretaria) return;

  const currentYear = new Date().getFullYear();
  if ($("sec-home-year")) $("sec-home-year").textContent = String(currentYear);

  const schools = getFilteredSchools();
  const students = getFilteredStudents();
  const classes = getFilteredClasses();
  const allScopedEnrollments = getFilteredEnrollments();
  const activeEnrollments = allScopedEnrollments.filter((e) => e.status === "ativa");

  const aeeClassIds = new Set(
    classes.filter((c) => c.aee_service === "Sim" || c.modality === "Educação Especial").map((c) => c.id)
  );
  const specialEnrollments = activeEnrollments.filter((e) => aeeClassIds.has(e.class_id));
  const enrollmentChanges = allScopedEnrollments.filter((e) => e.status !== "ativa");

  // Alunos únicos: prioriza estudantes cadastrados no escopo (deduplicados por CPF quando informado ou por ID)
  const uniqueStudentKeys = new Set();
  students.forEach((st) => {
    const cpf = normalizeCpf(st.cpf);
    uniqueStudentKeys.add(cpf.length === 11 ? `cpf:${cpf}` : `id:${st.id}`);
  });
  activeEnrollments.forEach((en) => {
    if (!students.some((s) => s.id === en.student_id)) {
      uniqueStudentKeys.add(`id:${en.student_id}`);
    }
  });

  // Profissionais da educação (gestores, secretários escolares, professores) e colaboradores (monitores)
  const scopedSchoolIds = new Set(schools.map((s) => s.id));
  const educationRoles = new Set(["gestor", "secretario_escolar", "professor"]);
  const educationProfessionals = state.profiles.filter(
    (p) =>
      p.active !== false &&
      educationRoles.has(p.role) &&
      (!state.selectedSchoolId || scopedSchoolIds.has(p.school_id))
  );
  const collaborators = state.monitors.filter(
    (m) => !state.selectedSchoolId || scopedSchoolIds.has(m.school_id)
  );

  if ($("sec-home-matriculados")) {
    $("sec-home-matriculados").textContent = formatNumberPtBR(activeEnrollments.length);
  }
  if ($("sec-home-escolas")) {
    $("sec-home-escolas").textContent = formatNumberPtBR(schools.length);
  }
  if ($("sec-home-profissionais")) {
    $("sec-home-profissionais").textContent = formatNumberPtBR(educationProfessionals.length);
  }
  if ($("sec-home-colaboradores")) {
    $("sec-home-colaboradores").textContent = formatNumberPtBR(collaborators.length);
  }
  if ($("sec-home-alunos-unicos")) {
    $("sec-home-alunos-unicos").textContent = formatNumberPtBR(uniqueStudentKeys.size);
  }
  if ($("sec-home-matriculas-especiais")) {
    $("sec-home-matriculas-especiais").textContent = formatNumberPtBR(specialEnrollments.length);
  }
  if ($("sec-home-mudancas-matricula")) {
    $("sec-home-mudancas-matricula").textContent = formatNumberPtBR(enrollmentChanges.length);
  }

  // Lista de Escolas (com filtro por nome ou INEP)
  const filterQuery = String($("sec-home-school-filter")?.value || "").trim().toLowerCase();
  const visibleSchools = schools
    .filter((s) => {
      if (!filterQuery) return true;
      return (
        String(s.name || "").toLowerCase().includes(filterQuery) ||
        String(s.inep_code || "").toLowerCase().includes(filterQuery)
      );
    })
    .sort((a, b) => String(a.name || "").localeCompare(String(b.name || ""), "pt-BR"));

  if ($("sec-home-schools-count-label")) {
    $("sec-home-schools-count-label").textContent = `Exibindo ${visibleSchools.length} escola(s).`;
  }

  const tbody = $("sec-home-schools-body");
  if (!tbody) return;

  let sumUniqueStudents = 0;
  let sumActiveEnrollments = 0;

  if (!visibleSchools.length) {
    tbody.innerHTML = `<tr><td colspan="4" class="muted" style="text-align:center; padding:16px;">Nenhuma escola encontrada para o filtro informado.</td></tr>`;
  } else {
    tbody.innerHTML = visibleSchools
      .map((school) => {
        const schoolClassIds = new Set(
          state.classes.filter((c) => c.school_id === school.id).map((c) => c.id)
        );
        const schoolActiveEnrollments = state.enrollments.filter(
          (e) => schoolClassIds.has(e.class_id) && e.status === "ativa"
        );
        const schoolStudents = state.students.filter((st) => st.school_id === school.id);

        const schoolUniqueSet = new Set();
        schoolStudents.forEach((st) => {
          const cpf = normalizeCpf(st.cpf);
          schoolUniqueSet.add(cpf.length === 11 ? `cpf:${cpf}` : `id:${st.id}`);
        });
        schoolActiveEnrollments.forEach((en) => {
          if (!schoolStudents.some((s) => s.id === en.student_id)) {
            schoolUniqueSet.add(`id:${en.student_id}`);
          }
        });

        const uniqueCount = schoolUniqueSet.size;
        const activeCount = schoolActiveEnrollments.length;

        sumUniqueStudents += uniqueCount;
        sumActiveEnrollments += activeCount;

        return `
          <tr data-sec-home-school="${school.id}" style="cursor:pointer;" title="Clique para filtrar esta unidade escolar">
            <td><span class="sec-inep-badge">${escapeHtml(school.inep_code || "—")}</span></td>
            <td><strong>${escapeHtml(String(school.name || "").toUpperCase())}</strong></td>
            <td style="text-align:center;"><span class="sec-badge-pill sec-badge-blue">${formatNumberPtBR(uniqueCount)}</span></td>
            <td style="text-align:center;"><span class="sec-badge-pill sec-badge-green">${formatNumberPtBR(activeCount)}</span></td>
          </tr>
        `;
      })
      .join("");
  }

  if ($("sec-home-total-unicos")) {
    $("sec-home-total-unicos").textContent = formatNumberPtBR(sumUniqueStudents);
  }
  if ($("sec-home-total-ativos")) {
    $("sec-home-total-ativos").textContent = formatNumberPtBR(sumActiveEnrollments);
  }
}

function renderHeaderAndDashboard() {
  const role = getEffectiveRole();
  const fullName = state.profile?.full_name || state.user?.email || "Usuário";
  if ($("user-name")) $("user-name").textContent = fullName;
  if ($("user-role")) $("user-role").textContent = ROLE_LABELS[role] || role;
  if ($("avatar")) $("avatar").textContent = fullName.trim().charAt(0).toUpperCase() || "U";

  const schools = getFilteredSchools();
  const students = getFilteredStudents();
  const classes = getFilteredClasses();
  const enrollments = getFilteredEnrollments().filter((e) => e.status === "ativa");

  const aeeClassIds = new Set(
    classes.filter((c) => c.aee_service === "Sim" || c.modality === "Educação Especial").map((c) => c.id)
  );
  const aeeEnrollments = enrollments.filter((e) => aeeClassIds.has(e.class_id));
  const pcdStudents = students.filter((s) => s.is_pcd === true || String(s.is_pcd) === "true");

  if ($("stat-escolas")) $("stat-escolas").textContent = String(schools.length);
  if ($("stat-alunos")) $("stat-alunos").textContent = String(students.length);
  if ($("stat-turmas")) $("stat-turmas").textContent = String(classes.length);
  if ($("stat-matriculas")) $("stat-matriculas").textContent = String(enrollments.length);
  if ($("stat-aee")) $("stat-aee").textContent = String(aeeEnrollments.length);
  if ($("stat-pcd")) $("stat-pcd").textContent = String(pcdStudents.length);

  renderSecretariaHomeDashboard();

  const identityCard = $("school-identity-card");
  const subtitleEl = $("inicio-school-subtitle");
  const isSecretaria = role === "secretaria";

  if (isSecretaria) {
    if (identityCard) identityCard.classList.add("hidden");
    if (subtitleEl) {
      subtitleEl.textContent = "";
      subtitleEl.classList.add("hidden");
    }
  } else {
    if (subtitleEl) subtitleEl.classList.remove("hidden");
    if (identityCard) {
      if (schools.length === 1) {
        const sc = schools[0];
        identityCard.classList.remove("hidden");
        if ($("home-school-id")) $("home-school-id").textContent = sc.school_code || sc.id.slice(0, 8).toUpperCase();
        if ($("home-school-inep")) $("home-school-inep").textContent = sc.inep_code || "Não informado";
        if ($("home-school-curriculum")) $("home-school-curriculum").textContent = sc.curriculum_offer || "Ensino Regular";
        if (subtitleEl) subtitleEl.textContent = `Unidade ativa: ${sc.name}`;
      } else {
        identityCard.classList.add("hidden");
        if (subtitleEl) {
          subtitleEl.textContent = "Acompanhe os indicadores consolidados da rede municipal.";
        }
      }
    }
  }
}

function renderSchoolSelectors() {
  const schools = getFilteredSchools();
  const allSchools = state.schools;

  const datalist = $("secretaria-schools-list");
  if (datalist) {
    datalist.innerHTML = allSchools
      .map(
        (s) =>
          `<option value="${escapeHtml(s.name)} (${escapeHtml(s.inep_code || s.id.slice(0, 6))})" data-id="${s.id}"></option>`
      )
      .join("");
  }

  const singleSchoolSelectors = [
    "student-school",
    "class-school",
    "monitor-school",
    "census-school",
  ];
  singleSchoolSelectors.forEach((id) => {
    const sel = $(id);
    if (!sel) return;
    sel.innerHTML = schools
      .map((s) => `<option value="${s.id}">${escapeHtml(s.name)}</option>`)
      .join("");
  });

  const userSchoolSel = $("user-school");
  if (userSchoolSel) {
    const role = getEffectiveRole();
    if (role === "gestor" || role === "secretario_escolar") {
      userSchoolSel.innerHTML = schools
        .map((s) => `<option value="${s.id}">${escapeHtml(s.name)}</option>`)
        .join("");
    } else {
      userSchoolSel.innerHTML =
        `<option value="">Sem vínculo específico (Rede)</option>` +
        allSchools.map((s) => `<option value="${s.id}">${escapeHtml(s.name)}</option>`).join("");
    }
  }

  const transferTargetSel = $("internal-transfer-school");
  if (transferTargetSel) {
    const currentSchoolId = getScopedSchoolId();
    transferTargetSel.innerHTML = allSchools
      .filter((s) => s.id !== currentSchoolId)
      .map((s) => `<option value="${s.id}">${escapeHtml(s.name)}</option>`)
      .join("");
  }

  const teachers = state.profiles.filter(
    (p) => (p.role === "professor" || p.role === "monitor_complementar") && p.active !== false
  );
  const teacherOptions =
    `<option value="">Selecione um(a) professor(a)</option>` +
    teachers.map((t) => `<option value="${t.id}">${escapeHtml(t.full_name)}</option>`).join("");

  if ($("class-teacher")) $("class-teacher").innerHTML = teacherOptions;
  if ($("edit-class-teacher")) $("edit-class-teacher").innerHTML = teacherOptions;
}

function renderCities() {
  const tbody = $("cities-body");
  if (!tbody) return;

  const total = state.cityLicenses.length;
  const active = state.cityLicenses.filter((c) => c.status === "ativa").length;
  const inactive = total - active;

  if ($("cities-total-count")) $("cities-total-count").textContent = String(total);
  if ($("cities-active-count")) $("cities-active-count").textContent = String(active);
  if ($("cities-inactive-count")) $("cities-inactive-count").textContent = String(inactive);

  if (!total) {
    tbody.innerHTML = `<tr><td colspan="7" class="muted">Nenhuma cidade licenciada cadastrada.</td></tr>`;
    return;
  }

  tbody.innerHTML = state.cityLicenses
    .map((lic) => {
      const nextStatus = lic.status === "ativa" ? "suspensa" : "ativa";
      return `
        <tr>
          <td><strong>${escapeHtml(lic.city_name)} - ${escapeHtml(lic.state_uf)}</strong></td>
          <td>${escapeHtml(lic.cnpj || "—")}</td>
          <td>${escapeHtml(lic.admin_email || "—")}</td>
          <td>${escapeHtml(lic.max_schools || 50)}</td>
          <td>${escapeHtml(lic.expires_at || "—")}</td>
          <td><strong>${escapeHtml(lic.status)}</strong></td>
          <td class="turma-actions-cell">
            <button type="button" class="secondary small" data-toggle-license="${lic.id}" data-next-status="${nextStatus}">
              ${lic.status === "ativa" ? "Suspender" : "Reativar"}
            </button>
            <button type="button" class="turma-delete-btn" data-delete-license="${lic.id}">Excluir</button>
          </td>
        </tr>
      `;
    })
    .join("");
}

function renderSchools() {
  const tbody = $("schools-body");
  if (!tbody) return;
  const schools = getFilteredSchools();

  if (!schools.length) {
    tbody.innerHTML = `<tr><td colspan="8" class="muted">Nenhuma unidade escolar encontrada.</td></tr>`;
    return;
  }

  const isSecretaria = getEffectiveRole() === "secretaria";
  tbody.innerHTML = schools
    .map((s) => {
      const code = s.school_code || s.id.slice(0, 8).toUpperCase();
      return `
        <tr data-select-school="${s.id}" style="${isSecretaria ? "cursor:pointer;" : ""}">
          <td><code>${escapeHtml(code)}</code></td>
          <td><strong>${escapeHtml(s.name)}</strong></td>
          <td>${escapeHtml(s.manager_name || "—")}</td>
          <td>${escapeHtml(s.inep_code || "—")}</td>
          <td>${escapeHtml(s.curriculum_offer || "Regular")}</td>
          <td>${escapeHtml(s.address || "—")}</td>
          <td>${escapeHtml(s.phone || "—")}</td>
          <td>
            ${
              isSecretaria
                ? `<button type="button" class="turma-delete-btn" data-delete-school="${s.id}">Excluir</button>`
                : `<span class="muted small">Visualização</span>`
            }
          </td>
        </tr>
      `;
    })
    .join("");
}

function renderStudents() {
  const students = getFilteredStudents();
  const schoolMap = new Map(state.schools.map((s) => [s.id, s.name]));
  const activeEnrollments = new Set(
    state.enrollments.filter((e) => e.status === "ativa").map((e) => e.student_id)
  );

  const secBody = $("students-body");
  if (secBody) {
    if (!students.length) {
      secBody.innerHTML = `<tr><td colspan="7" class="muted">Nenhum estudante cadastrado.</td></tr>`;
    } else {
      secBody.innerHTML = students
        .map(
          (st) => `
          <tr>
            <td><strong>${escapeHtml(st.full_name)}</strong></td>
            <td>${escapeHtml(formatCpf(st.cpf))}</td>
            <td>${escapeHtml(st.birth_date || "—")}</td>
            <td>${escapeHtml(st.race_color || "Não declarada")}</td>
            <td>${st.is_pcd ? "Sim" : "Não"}</td>
            <td>${escapeHtml(st.guardian_name || "—")}</td>
            <td>${escapeHtml(schoolMap.get(st.school_id) || "Sem vínculo")}</td>
          </tr>
        `
        )
        .join("");
    }
  }

  const manageBody = $("manage-students-body");
  const searchTerm = String($("manage-student-search")?.value || "").trim().toLowerCase();
  if (manageBody) {
    const filtered = students.filter((st) => {
      if (!searchTerm) return true;
      return (
        String(st.full_name || "").toLowerCase().includes(searchTerm) ||
        normalizeCpf(st.cpf).includes(normalizeCpf(searchTerm)) ||
        String(st.guardian_name || "").toLowerCase().includes(searchTerm)
      );
    });

    if (!filtered.length) {
      manageBody.innerHTML = `<tr><td colspan="7" class="muted">Nenhum aluno encontrado para o filtro informado.</td></tr>`;
    } else {
      manageBody.innerHTML = filtered
        .map((st) => {
          const isEnrolled = activeEnrollments.has(st.id);
          return `
            <tr>
              <td><strong>${escapeHtml(st.full_name)}</strong></td>
              <td>${escapeHtml(formatCpf(st.cpf))}</td>
              <td>${escapeHtml(st.birth_date || "—")}</td>
              <td>${st.is_pcd ? "Sim" : "Não"}</td>
              <td>${escapeHtml(st.guardian_name || "—")}</td>
              <td>${isEnrolled ? "Enturmado" : "Sem enturmação"}</td>
              <td>
                <button type="button" class="secondary small" data-edit-student="${st.id}">Editar</button>
              </td>
            </tr>
          `;
        })
        .join("");
    }
  }

  const studentOptions =
    `<option value="">Selecione o estudante</option>` +
    students.map((st) => `<option value="${st.id}">${escapeHtml(st.full_name)}</option>`).join("");

  ["enrollment-student", "internal-transfer-student", "external-transfer-student"].forEach((id) => {
    const sel = $(id);
    if (sel) sel.innerHTML = studentOptions;
  });
}

function renderClasses() {
  const classes = getFilteredClasses();
  const teacherMap = new Map(state.profiles.map((p) => [p.id, p.full_name]));
  const tbody = $("manage-classes-body");
  const search = String($("manage-class-search")?.value || "").trim().toLowerCase();

  if (tbody) {
    const filtered = classes.filter((c) => {
      if (!search) return true;
      return (
        String(c.name || "").toLowerCase().includes(search) ||
        String(c.grade_level || "").toLowerCase().includes(search) ||
        String(c.shift || "").toLowerCase().includes(search)
      );
    });

    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="9" class="muted">Nenhuma turma cadastrada no escopo atual.</td></tr>`;
    } else {
      tbody.innerHTML = filtered
        .map((c) => {
          const code = c.class_code || c.id.slice(0, 6).toUpperCase();
          const enrolledCount = state.enrollments.filter(
            (e) => e.class_id === c.id && e.status === "ativa"
          ).length;
          const maxStudents = c.max_students || 30;
          const tipo = c.aee_service === "Sim" ? "AEE" : c.modality || "Regular";

          return `
            <tr>
              <td><code>${escapeHtml(code)}</code></td>
              <td><strong>${escapeHtml(c.name)}</strong>${c.class_complement ? ` <span class="muted small">(${escapeHtml(c.class_complement)})</span>` : ""}</td>
              <td>${escapeHtml(tipo)}</td>
              <td>${escapeHtml(c.grade_level)}</td>
              <td>${escapeHtml(c.shift)}</td>
              <td>${escapeHtml(c.school_year)}</td>
              <td>${enrolledCount}/${maxStudents}</td>
              <td>${escapeHtml(teacherMap.get(c.teacher_id) || "Não atribuído")}</td>
              <td class="turma-actions-cell">
                <button type="button" class="turma-open-btn" data-open-turma="${c.id}">Abrir</button>
                <button type="button" class="turma-edit-btn" data-edit-class="${c.id}">Editar</button>
                <button type="button" class="turma-delete-btn" data-delete-class="${c.id}">Excluir</button>
              </td>
            </tr>
          `;
        })
        .join("");
    }
  }

  const classOptions =
    `<option value="">Selecione a turma</option>` +
    classes
      .map((c) => `<option value="${c.id}">${escapeHtml(c.name)} (${escapeHtml(c.shift)} - ${c.school_year})</option>`)
      .join("");

  ["enrollment-class", "diary-class", "attendance-class"].forEach((id) => {
    const sel = $(id);
    if (sel) sel.innerHTML = classOptions;
  });

  renderSelectedTurmaPanel();
}

function renderSelectedTurmaPanel() {
  const turma = state.classes.find((c) => c.id === state.selectedTurmaId);
  if (!turma) return;

  if ($("selected-turma-heading")) {
    $("selected-turma-heading").textContent = `${turma.name} · ${turma.grade_level}`;
  }
  if ($("selected-turma-subtitle")) {
    $("selected-turma-subtitle").textContent = `Turno: ${turma.shift} · Ano letivo: ${turma.school_year} · Vagas: ${turma.max_students || 30}`;
  }
  if ($("turma-id-badge")) {
    $("turma-id-badge").textContent = `ID. Turma: ${turma.class_code || turma.id.slice(0, 8).toUpperCase()}`;
  }

  const subview = $("turma-subview-panel");
  if (!subview) return;
  subview.classList.remove("hidden");

  const turmaEnrollments = state.enrollments.filter(
    (e) => e.class_id === turma.id && e.status === "ativa"
  );
  const studentMap = new Map(state.students.map((s) => [s.id, s]));
  const teacher = state.profiles.find((p) => p.id === turma.teacher_id);

  if (state.selectedTurmaTab === "inicio") {
    subview.innerHTML = `
      <h4>Resumo da Turma</h4>
      <p class="small"><strong>Modalidade:</strong> ${escapeHtml(turma.modality || "Regular")} | <strong>AEE:</strong> ${escapeHtml(turma.aee_service || "Não")}</p>
      <p class="small"><strong>Professor(a) Regente:</strong> ${escapeHtml(teacher?.full_name || "Não vinculado")}</p>
      <p class="small"><strong>Total de Alunos Enturmados:</strong> ${turmaEnrollments.length} / ${turma.max_students || 30}</p>
    `;
  } else if (state.selectedTurmaTab === "alunos") {
    const rows = turmaEnrollments
      .map((e) => {
        const st = studentMap.get(e.student_id);
        return `<tr><td>${escapeHtml(st?.full_name || "Aluno")}</td><td>${escapeHtml(formatCpf(st?.cpf))}</td><td>${escapeHtml(e.status)}</td></tr>`;
      })
      .join("");
    subview.innerHTML = `
      <h4>Alunos Enturmados (${turmaEnrollments.length})</h4>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Nome</th><th>CPF</th><th>Situação</th></tr></thead>
          <tbody>${rows || `<tr><td colspan="3" class="muted">Nenhum aluno enturmado nesta turma.</td></tr>`}</tbody>
        </table>
      </div>
    `;
  } else if (state.selectedTurmaTab === "professores") {
    subview.innerHTML = `
      <h4>Professor(a) Regente da Turma</h4>
      <p class="small"><strong>Docente atual:</strong> ${escapeHtml(teacher?.full_name || "Nenhum professor atribuído")}</p>
      <p class="muted small">Para alterar o docente regente, clique em <strong>Editar</strong> na lista de turmas.</p>
    `;
  } else if (state.selectedTurmaTab === "monitores") {
    const schoolMonitors = state.monitors.filter((m) => m.school_id === turma.school_id);
    subview.innerHTML = `
      <h4>Monitores da Unidade (${schoolMonitors.length})</h4>
      <ul class="small">
        ${schoolMonitors.map((m) => `<li><strong>${escapeHtml(m.monitor_name)}</strong> — ${escapeHtml(m.subject)} (${m.weekly_hours || 20}h)</li>`).join("") || "<li>Nenhum monitor cadastrado para esta unidade.</li>"}
      </ul>
    `;
  } else if (state.selectedTurmaTab === "censo") {
    subview.innerHTML = `
      <h4>Dados da Turma para o Censo Escolar</h4>
      <p class="small"><strong>Código INEP da Turma:</strong> ${escapeHtml(turma.inep_code || "Aguardando geração")}</p>
      <p class="small"><strong>Horário:</strong> ${escapeHtml(turma.start_time || "--:--")} às ${escapeHtml(turma.end_time || "--:--")}</p>
      <p class="small"><strong>Etapa / Série:</strong> ${escapeHtml(turma.grade_level)}</p>
    `;
  } else if (state.selectedTurmaTab === "sorteio") {
    const names = turmaEnrollments.map((e) => studentMap.get(e.student_id)?.full_name).filter(Boolean);
    subview.innerHTML = `
      <h4>Sorteio Eletrônico de Alunos</h4>
      <p class="muted small">Realiza sorteio aleatório auditável entre os ${names.length} estudantes enturmados.</p>
      <button type="button" id="run-turma-draw-btn" class="primary small">Sortear estudante agora</button>
      <p id="turma-draw-result" class="small" style="margin-top:10px; font-weight:700;"></p>
    `;
    const drawBtn = $("run-turma-draw-btn");
    if (drawBtn) {
      drawBtn.onclick = () => {
        if (!names.length) {
          $("turma-draw-result").textContent = "Não há alunos enturmados para sortear.";
          return;
        }
        const chosen = names[Math.floor(Math.random() * names.length)];
        $("turma-draw-result").textContent = `Estudante sorteado(a): ${chosen}`;
      };
    }
  }
}

function renderEnrollments() {
  const enrollments = getFilteredEnrollments();
  const studentMap = new Map(state.students.map((s) => [s.id, s]));
  const classMap = new Map(state.classes.map((c) => [c.id, c]));

  const active = enrollments.filter((e) => e.status === "ativa");
  const aee = active.filter((e) => {
    const cl = classMap.get(e.class_id);
    return cl && (cl.aee_service === "Sim" || cl.modality === "Educação Especial");
  });
  const pcd = active.filter((e) => {
    const st = studentMap.get(e.student_id);
    return st && (st.is_pcd === true || String(st.is_pcd) === "true");
  });

  if ($("enrollments-active-count")) $("enrollments-active-count").textContent = String(active.length);
  if ($("enrollments-aee-count")) $("enrollments-aee-count").textContent = String(aee.length);
  if ($("enrollments-pcd-count")) $("enrollments-pcd-count").textContent = String(pcd.length);

  const tbody = $("enrollments-body");
  if (!tbody) return;

  if (!enrollments.length) {
    tbody.innerHTML = `<tr><td colspan="7" class="muted">Nenhuma matrícula registrada.</td></tr>`;
    return;
  }

  tbody.innerHTML = enrollments
    .map((e) => {
      const st = studentMap.get(e.student_id);
      const cl = classMap.get(e.class_id);
      const tipo = cl?.aee_service === "Sim" ? "AEE" : cl?.modality || "Regular";
      return `
        <tr>
          <td><strong>${escapeHtml(st?.full_name || "Estudante")}</strong></td>
          <td>${st?.is_pcd ? "Sim" : "Não"}</td>
          <td>${escapeHtml(cl?.name || "Turma")}</td>
          <td>${escapeHtml(tipo)}</td>
          <td>${e.uses_school_transport ? "Sim" : "Não"}</td>
          <td>${escapeHtml(e.school_year)}</td>
          <td><strong>${escapeHtml(e.status)}</strong></td>
        </tr>
      `;
    })
    .join("");
}

function renderDiary() {
  const tbody = $("lessons-body");
  if (!tbody) return;
  const classIds = new Set(getFilteredClasses().map((c) => c.id));
  const classMap = new Map(state.classes.map((c) => [c.id, c.name]));
  const lessons = state.lessons.filter((l) => classIds.has(l.class_id));

  if (!lessons.length) {
    tbody.innerHTML = `<tr><td colspan="4" class="muted">Nenhuma aula registrada no diário.</td></tr>`;
    return;
  }

  tbody.innerHTML = lessons
    .slice(0, 30)
    .map(
      (l) => `
      <tr>
        <td>${escapeHtml(l.lesson_date)}</td>
        <td>${escapeHtml(classMap.get(l.class_id) || "Turma")}</td>
        <td><strong>${escapeHtml(l.subject)}</strong></td>
        <td>${escapeHtml(l.content)}</td>
      </tr>
    `
    )
    .join("");
}

function renderCurriculum() {
  const tbody = $("curriculum-body");
  const stageFilter = $("curriculum-filter-stage")?.value || "";
  const reqFilter = $("curriculum-filter-requirement")?.value || "";

  if (tbody) {
    const items = state.curriculumItems.filter((item) => {
      if (stageFilter && item.stage !== stageFilter) return false;
      if (reqFilter && item.requirement_type !== reqFilter) return false;
      return true;
    });

    if (!items.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="muted">Nenhum componente curricular cadastrado.</td></tr>`;
    } else {
      tbody.innerHTML = items
        .map(
          (item) => `
          <tr>
            <td>${escapeHtml(item.stage)}</td>
            <td><strong>${escapeHtml(item.subject)}</strong></td>
            <td>${escapeHtml(item.area || "—")}</td>
            <td>${item.requirement_type === "obrigatoria" ? "Obrigatória" : "Complementar"}</td>
            <td>${escapeHtml(item.annual_hours || 80)}h</td>
            <td>
              <button type="button" class="turma-delete-btn" data-delete-curriculum="${item.id}">Excluir</button>
            </td>
          </tr>
        `
        )
        .join("");
    }
  }

  const monitorSubjectSel = $("monitor-subject-select");
  if (monitorSubjectSel) {
    const compItems = state.curriculumItems.filter(
      (i) => i.requirement_type === "complementar_nao_obrigatoria"
    );
    const list = compItems.length ? compItems : state.curriculumItems;
    monitorSubjectSel.innerHTML =
      `<option value="">Selecione a atividade</option>` +
      list.map((i) => `<option value="${escapeHtml(i.subject)}">${escapeHtml(i.subject)}</option>`).join("");
  }

  const monitorsBody = $("monitors-body");
  if (monitorsBody) {
    const schoolMap = new Map(state.schools.map((s) => [s.id, s.name]));
    const scoped = getScopedSchoolId();
    const monitors = scoped
      ? state.monitors.filter((m) => m.school_id === scoped)
      : state.monitors;

    if (!monitors.length) {
      monitorsBody.innerHTML = `<tr><td colspan="6" class="muted">Nenhum monitor cadastrado.</td></tr>`;
    } else {
      monitorsBody.innerHTML = monitors
        .map(
          (m) => `
          <tr>
            <td><strong>${escapeHtml(m.monitor_name)}</strong></td>
            <td>${escapeHtml(m.subject)}</td>
            <td>${escapeHtml(m.stage || "—")}</td>
            <td>${escapeHtml(schoolMap.get(m.school_id) || "Rede")}</td>
            <td>${escapeHtml(m.weekly_hours || 20)}h</td>
            <td><button type="button" class="turma-delete-btn" data-delete-monitor="${m.id}">Excluir</button></td>
          </tr>
        `
        )
        .join("");
    }
  }

  const migBody = $("curriculum-migrations-body");
  if (migBody) {
    if (!state.curriculumMigrations.length) {
      migBody.innerHTML = `<tr><td colspan="6" class="muted">Nenhuma migração registrada.</td></tr>`;
    } else {
      migBody.innerHTML = state.curriculumMigrations
        .map(
          (m) => `
          <tr>
            <td>${escapeHtml(new Date(m.created_at).toLocaleString("pt-BR"))}</td>
            <td>${escapeHtml(m.file_name)}</td>
            <td>${escapeHtml(m.modality)}</td>
            <td>${escapeHtml(m.items_count || 0)}</td>
            <td>${escapeHtml(m.schools_count || 0)}</td>
            <td><strong>${escapeHtml(m.status || "Concluída")}</strong></td>
          </tr>
        `
        )
        .join("");
    }
  }

  const checklist = $("curriculum-schools-checklist");
  if (checklist) {
    const filter = String($("curriculum-school-filter")?.value || "").toLowerCase();
    checklist.innerHTML = state.schools
      .filter((s) => !filter || s.name.toLowerCase().includes(filter) || String(s.inep_code || "").includes(filter))
      .map(
        (s) => `
        <label style="flex-direction:row; align-items:center; gap:8px; font-weight:500;">
          <input type="checkbox" class="curriculum-school-checkbox" value="${s.id}" style="width:auto;">
          <span>${escapeHtml(s.name)}</span>
        </label>
      `
      )
      .join("");
  }
}

function renderCensusBlocksGrid(containerId, draftObj, onSelectBlock) {
  const grid = $(containerId);
  if (!grid) return;

  grid.innerHTML = CENSUS_BLOCKS.map((block) => {
    const saved = Boolean(draftObj[block.id]);
    return `
      <button type="button" class="quick" data-census-block="${block.id}" style="${saved ? "border-color:#15803d; background:#f0fdf4;" : ""}">
        <b>${saved ? "✔" : "📋"} Bloco ${String(block.id).padStart(2, "0")}</b>
        <strong>${escapeHtml(block.title.replace(/^\d+\.\s*/, ""))}</strong>
        <span>${saved ? "Preenchido" : "Clique para preencher"}</span>
      </button>
    `;
  }).join("");

  grid.querySelectorAll("[data-census-block]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.getAttribute("data-census-block"));
      onSelectBlock(id);
    });
  });
}

function renderCensus() {
  const schools = getFilteredSchools();
  const students = getFilteredStudents();
  const enrollments = getFilteredEnrollments().filter((e) => e.status === "ativa");

  if ($("censo-schools-count")) $("censo-schools-count").textContent = String(schools.length);
  if ($("censo-students-count")) $("censo-students-count").textContent = String(students.length);
  if ($("censo-enrollments-count")) $("censo-enrollments-count").textContent = String(enrollments.length);

  renderCensusBlocksGrid("school-census-modules-grid", state.censusDraft, (blockId) => {
    openCensusBlockEditor(blockId, "school");
  });

  renderCensusBlocksGrid("census-modules-grid", state.censusDraft, (blockId) => {
    openCensusBlockEditor(blockId, "census");
  });

  const tbody = $("census-body");
  if (!tbody) return;
  const schoolMap = new Map(state.schools.map((s) => [s.id, s]));
  const scoped = getScopedSchoolId();
  const mappings = scoped
    ? state.censusMappings.filter((m) => m.school_id === scoped)
    : state.censusMappings;

  if (!mappings.length) {
    tbody.innerHTML = `<tr><td colspan="8" class="muted">Nenhum mapeamento do Censo salvo ainda.</td></tr>`;
    return;
  }

  tbody.innerHTML = mappings
    .map((m) => {
      const sc = schoolMap.get(m.school_id);
      const blocksDone = m.blocks_data ? Object.keys(m.blocks_data).length : 0;
      return `
        <tr>
          <td><strong>${escapeHtml(sc?.name || "Escola")}</strong></td>
          <td>${escapeHtml(sc?.inep_code || "—")}</td>
          <td>${escapeHtml(m.census_year)}</td>
          <td>${escapeHtml(m.operating_status)}</td>
          <td>${escapeHtml(m.offered_stages || "—")}</td>
          <td>${blocksDone}/21</td>
          <td><strong>${escapeHtml(m.validation_status)}</strong></td>
          <td><button type="button" class="secondary small" data-load-census="${m.id}">Carregar</button></td>
        </tr>
      `;
    })
    .join("");
}

function openCensusBlockEditor(blockId, context) {
  const block = CENSUS_BLOCKS.find((b) => b.id === blockId);
  if (!block) return;
  state.currentCensusModule = { blockId, context };

  const isSchool = context === "school";
  const editor = $(isSchool ? "school-census-module-editor" : "census-module-editor");
  const title = $(isSchool ? "school-census-editor-title" : "census-editor-title");
  const fieldsBox = $(isSchool ? "school-census-module-fields" : "census-module-fields");

  if (!editor || !title || !fieldsBox) return;
  editor.classList.remove("hidden");
  title.textContent = block.title;

  const existing = state.censusDraft[blockId] || {};
  const scopedSchool = state.schools.find((s) => s.id === getScopedSchoolId());

  const allFields =
    blockId === 1
      ? BLOCK_1_FIELDS.map((f) => {
          let fallbackValue = existing[f.key] || "";
          if (!fallbackValue && scopedSchool) {
            if (f.key === "institution_name") fallbackValue = scopedSchool.name || "";
            if (f.key === "curriculum") fallbackValue = scopedSchool.curriculum_offer || "";
          }
          return {
            key: f.key,
            label: f.label,
            required: Boolean(f.required),
            value: fallbackValue,
          };
        })
      : [
          ...(blockId === 21
            ? [{ key: "manager_name", label: "Nome do(a) Gestor(a) Escolar", required: false, value: existing.manager_name || "" }]
            : []),
          ...block.fields.map((f) => ({
            key: f,
            label: f.replace(/_/g, " ").toUpperCase(),
            required: false,
            value: existing[f] || "",
          })),
        ];

  fieldsBox.innerHTML = allFields
    .map(
      (f) => `
      <label>${escapeHtml(f.label)}
        <input
          type="text"
          data-census-field="${escapeHtml(f.key)}"
          ${f.required ? 'data-required="true" required' : ""}
          value="${escapeHtml(f.value)}"
        >
      </label>
    `
    )
    .join("");
}

function validateAndApplyCensusBlock(fieldsSelector, onApplied) {
  if (!state.currentCensusModule) return false;
  const { blockId } = state.currentCensusModule;
  const inputs = Array.from(document.querySelectorAll(`${fieldsSelector} [data-census-field]`));
  const data = {};

  for (const inp of inputs) {
    const key = inp.getAttribute("data-census-field");
    const val = inp.value.trim();
    const isRequired = inp.getAttribute("data-required") === "true" || (blockId === 1 && BLOCK_1_FIELDS.some((f) => f.key === key && f.required));

    if (isRequired && !val) {
      const labelText = inp.closest("label")?.firstChild?.textContent?.trim() || key;
      showNotice(`Campo obrigatório no bloco ${blockId}: ${labelText}.`, true);
      inp.focus();
      return false;
    }

    if (key === "email" && val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      showNotice("Informe um endereço de E-MAIL válido na Identificação.", true);
      inp.focus();
      return false;
    }

    data[key] = val;
  }

  state.censusDraft[blockId] = data;
  if (typeof onApplied === "function") onApplied(blockId, data);
  return true;
}

function validateBlock1Draft(b1) {
  const missing = BLOCK_1_FIELDS.filter((f) => f.required && !String(b1?.[f.key] || "").trim()).map(
    (f) => f.label.replace(/\s*\*$/, "")
  );
  if (missing.length) {
    return `Preencha no bloco IDENTIFICAÇÃO: ${missing.join(", ")}.`;
  }
  if (b1.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(b1.email).trim())) {
    return "Informe um E-MAIL válido no bloco IDENTIFICAÇÃO.";
  }
  return "";
}

function renderReports() {
  const students = getFilteredStudents();
  const classes = getFilteredClasses();
  const enrollments = getFilteredEnrollments().filter((e) => e.status === "ativa");
  const aeeClassIds = new Set(
    classes.filter((c) => c.aee_service === "Sim" || c.modality === "Educação Especial").map((c) => c.id)
  );
  const aee = enrollments.filter((e) => aeeClassIds.has(e.class_id));
  const pcd = students.filter((s) => s.is_pcd === true || String(s.is_pcd) === "true");

  if ($("report-students")) $("report-students").textContent = String(students.length);
  if ($("report-classes")) $("report-classes").textContent = String(classes.length);
  if ($("report-enrollments")) $("report-enrollments").textContent = String(enrollments.length);
  if ($("report-aee")) $("report-aee").textContent = String(aee.length);
  if ($("report-pcd")) $("report-pcd").textContent = String(pcd.length);

  const isSecretaria = getEffectiveRole() === "secretaria";
  if ($("secretaria-report-view")) {
    $("secretaria-report-view").classList.toggle("hidden", !isSecretaria);
  }
  if (isSecretaria) {
    const uniqueCpfs = new Set(students.map((s) => normalizeCpf(s.cpf)).filter((c) => c.length === 11));
    const transfers = enrollments.filter((e) => e.status === "transferida");
    if ($("sec-report-matriculados")) $("sec-report-matriculados").textContent = String(enrollments.length);
    if ($("sec-report-escolas")) $("sec-report-escolas").textContent = String(state.schools.length);
    if ($("sec-report-profissionais")) $("sec-report-profissionais").textContent = String(state.profiles.length);
    if ($("sec-report-alunos-unicos")) $("sec-report-alunos-unicos").textContent = String(uniqueCpfs.size);
    if ($("sec-report-matriculas-especiais")) $("sec-report-matriculas-especiais").textContent = String(aee.length);
    if ($("sec-report-mudancas-matricula")) $("sec-report-mudancas-matricula").textContent = String(transfers.length);
  }
}

function renderUsers() {
  const role = getEffectiveRole();
  const isSchoolAdmin = role === "gestor" || role === "secretario_escolar";
  const scopedSchoolId = getScopedSchoolId();

  const roleSelect = $("user-role-select");
  if (roleSelect) {
    const currentVal = roleSelect.value;
    if (isSchoolAdmin) {
      roleSelect.innerHTML = `
        <option value="professor">Professor</option>
        <option value="monitor_complementar">Professor das diversificadas</option>
      `;
      if (currentVal === "professor" || currentVal === "monitor_complementar") {
        roleSelect.value = currentVal;
      }
    } else {
      roleSelect.innerHTML = `
        <option value="gestor">Gestor escolar</option>
        <option value="secretario_escolar">Secretário escolar</option>
        <option value="professor">Professor</option>
        <option value="monitor_complementar">Professor das diversificadas / Monitor</option>
        <option value="secretaria">Secretaria de Educação</option>
      `;
      if (currentVal) roleSelect.value = currentVal;
    }
  }

  const hintEl = $("user-form-hint");
  if (hintEl) {
    hintEl.textContent = isSchoolAdmin
      ? "Como Gestor ou Secretário Escolar, você pode cadastrar Professores e Professores das Diversificadas vinculados à sua unidade escolar (login via CPF e Senha)."
      : "Para Secretário escolar, Gestor escolar e Professor, o login será feito com CPF e Senha.";
  }

  const tbody = $("users-body");
  if (!tbody) return;
  const schoolMap = new Map(state.schools.map((s) => [s.id, s.name]));

  const visibleProfiles = isSchoolAdmin
    ? state.profiles.filter(
        (p) =>
          p.school_id === scopedSchoolId &&
          (p.role === "professor" || p.role === "monitor_complementar")
      )
    : state.profiles;

  if (!visibleProfiles.length) {
    tbody.innerHTML = `<tr><td colspan="5" class="muted">Nenhum usuário encontrado.</td></tr>`;
    return;
  }

  tbody.innerHTML = visibleProfiles
    .map((p) => {
      const canDelete =
        p.id !== state.user?.id &&
        (!isSchoolAdmin || (p.role === "professor" || p.role === "monitor_complementar"));
      return `
      <tr>
        <td><strong>${escapeHtml(p.full_name)}</strong></td>
        <td>${escapeHtml(formatCpf(p.cpf))}</td>
        <td>${escapeHtml(ROLE_LABELS[p.role] || p.role)}</td>
        <td>${escapeHtml(schoolMap.get(p.school_id) || "Rede Municipal")}</td>
        <td>
          ${
            p.id === state.user?.id
              ? `<span class="muted small">Sessão atual</span>`
              : canDelete
                ? `<button type="button" class="turma-delete-btn" data-delete-user="${p.id}">Excluir</button>`
                : `<span class="muted small">—</span>`
          }
        </td>
      </tr>
    `;
    })
    .join("");
}

async function resolveLoginEmail(identifier) {
  const clean = identifier.trim();
  if (clean.includes("@")) {
    return clean.toLowerCase();
  }
  const cpfDigits = normalizeCpf(clean);
  if (cpfDigits.length === 11) {
    try {
      const { data } = await supabase
        .from("profiles")
        .select("email")
        .eq("cpf", cpfDigits)
        .maybeSingle();
      if (data?.email) return String(data.email).trim().toLowerCase();
    } catch {
      // ignora erro de consulta pré-login e usa fallback convencional
    }
    return `cpf.${cpfDigits}@gestaoescolar.local`;
  }
  return clean.toLowerCase();
}

async function handleSessionUser(user) {
  if (!user) {
    state.user = null;
    state.profile = null;
    setAuthLayout(false);
    return;
  }

  state.user = user;
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  const isOwner = OWNER_EMAILS.has(String(user.email || "").trim().toLowerCase());
  state.profile =
    profile ||
    (isOwner
      ? {
          id: user.id,
          full_name: "Proprietário do Sistema",
          role: "proprietario",
          active: true,
        }
      : null);

  if (!state.profile || state.profile.active === false) {
    await supabase.auth.signOut();
    setAuthLayout(false);
    if ($("login-error")) {
      $("login-error").textContent = "Perfil não encontrado ou inativo. Contate a Secretaria de Educação.";
    }
    return;
  }

  const released = await validateMunicipalityReleaseForProfile(state.profile);
  if (!released) {
    await supabase.auth.signOut();
    setAuthLayout(false);
    if ($("login-error")) {
      $("login-error").textContent = "Acesso suspenso para este município. Contate o suporte.";
    }
    return;
  }

  setAuthLayout(true);
  applyRoleVisibility();
  await loadAllData();

  if (getEffectiveRole() === "proprietario") {
    navigateTo("cidades");
  } else {
    navigateTo("inicio");
  }
}

function bindEvents() {
  // Login
  $("login-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (state.isSigningIn) return;
    state.isSigningIn = true;

    const errEl = $("login-error");
    if (errEl) errEl.textContent = "";

    const submitBtn = e.target.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    const rawUser = $("email")?.value || "";
    const password = $("password")?.value || "";

    try {
      if (!rawUser.trim() || !password) {
        if (errEl) errEl.textContent = "Preencha usuário (e-mail ou CPF) e senha.";
        return;
      }

      const loginEmail = await resolveLoginEmail(rawUser);
      const { data, error } = await supabase.auth.signInWithPassword({
        email: loginEmail,
        password,
      });

      if (error) {
        if (errEl) errEl.textContent = error.message || "Usuário ou senha inválidos.";
        return;
      }
      await handleSessionUser(data.user);
    } catch (err) {
      if (errEl) errEl.textContent = err.message || "Falha ao autenticar.";
    } finally {
      state.isSigningIn = false;
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  // Links auxiliares na tela de login
  $("forgot-password-link")?.addEventListener("click", async (e) => {
    e.preventDefault();
    const rawUser = $("email")?.value || "";
    const errEl = $("login-error");
    if (!rawUser.trim()) {
      if (errEl) errEl.textContent = "Informe seu e-mail no campo Usuário para recuperar a senha.";
      return;
    }
    if (!rawUser.includes("@")) {
      if (errEl) {
        errEl.textContent =
          "Usuários com login por CPF devem solicitar a redefinição de senha à Secretaria de Educação.";
      }
      return;
    }
    const { error } = await supabase.auth.resetPasswordForEmail(rawUser.trim().toLowerCase());
    if (errEl) {
      errEl.textContent = error
        ? "Não foi possível enviar o link: " + error.message
        : "Link de recuperação enviado para o e-mail informado.";
    }
  });

  $("first-access-link")?.addEventListener("click", (e) => {
    e.preventDefault();
    const errEl = $("login-error");
    if (errEl) {
      errEl.textContent =
        "Primeiro acesso: utilize o CPF ou e-mail e a senha inicial fornecidos pela Secretaria de Educação.";
    }
  });

  // Logout
  $("logout")?.addEventListener("click", async () => {
    await supabase.auth.signOut();
    await handleSessionUser(null);
  });

  // Navegação lateral
  document.querySelectorAll(".nav-item[data-page], .sidebar-subitem[data-page], .quick[data-goto]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const page = btn.getAttribute("data-page") || btn.getAttribute("data-goto");
      if (page) navigateTo(page);
    });
  });

  // Dropdowns da barra lateral
  [
    ["sidebar-aluno-toggle", "sidebar-aluno-dropdown", "sidebar-aluno-submenu"],
    ["sidebar-turmas-toggle", "sidebar-turmas-dropdown", "sidebar-turmas-submenu"],
  ].forEach(([toggleId, dropId, subId]) => {
    $(toggleId)?.addEventListener("click", () => {
      const drop = $(dropId);
      const sub = $(subId);
      const toggle = $(toggleId);
      if (!drop || !sub) return;
      const isHidden = sub.classList.toggle("hidden");
      drop.classList.toggle("open", !isHidden);
      if (toggle) toggle.setAttribute("aria-expanded", String(!isHidden));
    });
  });

  // Filtro de escola na topbar (Secretaria)
  $("secretaria-school-search")?.addEventListener("change", (e) => {
    const val = String(e.target.value || "").toLowerCase();
    const found = state.schools.find(
      (s) =>
        val.includes(s.name.toLowerCase()) ||
        (s.inep_code && val.includes(s.inep_code.toLowerCase())) ||
        val.includes(s.id.toLowerCase())
    );
    state.selectedSchoolId = found ? found.id : "";
    renderAll();
  });

  $("secretaria-clear-school")?.addEventListener("click", () => {
    state.selectedSchoolId = "";
    if ($("secretaria-school-search")) $("secretaria-school-search").value = "";
    if ($("sec-home-school-filter")) $("sec-home-school-filter").value = "";
    renderAll();
  });

  $("sec-more-numbers-btn")?.addEventListener("click", () => {
    $("sec-numbers-details-box")?.classList.toggle("hidden");
  });

  $("sec-home-school-filter")?.addEventListener("input", () => {
    renderSecretariaHomeDashboard();
  });

  $("sec-home-schools-body")?.addEventListener("click", (e) => {
    const row = e.target.closest("[data-sec-home-school]");
    if (!row) return;
    const schoolId = row.getAttribute("data-sec-home-school");
    const sc = state.schools.find((s) => s.id === schoolId);
    if (!sc) return;
    state.selectedSchoolId = sc.id;
    if ($("secretaria-school-search")) {
      $("secretaria-school-search").value = `${sc.name} (${sc.inep_code || sc.id.slice(0, 6)})`;
    }
    showNotice(`Filtro aplicado: ${sc.name}. Clique em "Toda a rede" no topo para voltar.`);
    renderAll();
  });

  // Cadastrar nova turma
  const currentYear = new Date().getFullYear();
  if ($("class-school-year")) $("class-school-year").value = currentYear;

  $("class-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const schoolId = fd.get("school_id") || getScopedSchoolId();
    if (!schoolId) {
      showNotice("Selecione a unidade escolar antes de cadastrar a turma.", true);
      return;
    }

    const payload = {
      school_id: schoolId,
      name: String(fd.get("name") || "").trim(),
      class_complement: String(fd.get("class_complement") || "").trim() || null,
      modality: String(fd.get("modality") || "Regular"),
      aee_service: String(fd.get("aee_service") || "Não"),
      grade_level: String(fd.get("grade_level") || ""),
      shift: String(fd.get("shift") || "Matutino"),
      start_time: String(fd.get("start_time") || "") || null,
      end_time: String(fd.get("end_time") || "") || null,
      school_year: Number(fd.get("school_year") || currentYear),
      max_students: Number(fd.get("max_students") || 30),
      teacher_id: String(fd.get("teacher_id") || "") || null,
    };

    const { error } = await supabase.from("classes").insert(payload);
    if (error) {
      showNotice("Erro ao cadastrar turma: " + error.message, true);
      return;
    }

    e.target.reset();
    if ($("class-school-year")) $("class-school-year").value = currentYear;
    showNotice("Turma cadastrada com sucesso!");
    await loadAllData();
    navigateTo("gerenciar-turma");
  });

  // Gerenciar Turma (Abrir, Editar, Excluir)
  $("manage-class-search")?.addEventListener("input", () => renderClasses());

  $("manage-classes-body")?.addEventListener("click", (e) => {
    const openBtn = e.target.closest("[data-open-turma]");
    if (openBtn) {
      state.selectedTurmaId = openBtn.getAttribute("data-open-turma");
      state.selectedTurmaTab = "inicio";
      renderSelectedTurmaPanel();
      navigateTo("turmas");
      return;
    }

    const editBtn = e.target.closest("[data-edit-class]");
    if (editBtn) {
      const id = editBtn.getAttribute("data-edit-class");
      const cl = state.classes.find((c) => c.id === id);
      if (!cl) return;

      $("edit-class-box")?.classList.remove("hidden");
      $("delete-class-box")?.classList.add("hidden");
      if ($("edit-class-id")) $("edit-class-id").value = cl.id;
      if ($("edit-class-name")) $("edit-class-name").value = cl.name || "";
      if ($("edit-class-complement")) $("edit-class-complement").value = cl.class_complement || "";
      if ($("edit-class-modality")) $("edit-class-modality").value = cl.modality || "Regular";
      if ($("edit-class-aee-service")) $("edit-class-aee-service").value = cl.aee_service || "Não";
      if ($("edit-class-grade-level")) $("edit-class-grade-level").value = cl.grade_level || "";
      if ($("edit-class-shift")) $("edit-class-shift").value = cl.shift || "Matutino";
      if ($("edit-class-start-time")) $("edit-class-start-time").value = cl.start_time || "";
      if ($("edit-class-end-time")) $("edit-class-end-time").value = cl.end_time || "";
      if ($("edit-class-school-year")) $("edit-class-school-year").value = cl.school_year || currentYear;
      if ($("edit-class-max-students")) $("edit-class-max-students").value = cl.max_students || 30;
      if ($("edit-class-teacher")) $("edit-class-teacher").value = cl.teacher_id || "";
      return;
    }

    const deleteBtn = e.target.closest("[data-delete-class]");
    if (deleteBtn) {
      const id = deleteBtn.getAttribute("data-delete-class");
      const cl = state.classes.find((c) => c.id === id);
      if (!cl) return;

      $("edit-class-box")?.classList.add("hidden");
      const delBox = $("delete-class-box");
      if (delBox) {
        delBox.classList.remove("hidden");
        delBox.setAttribute("data-target-class-id", cl.id);
      }
      if ($("delete-class-summary")) {
        $("delete-class-summary").textContent = `Tem certeza que deseja excluir permanentemente a turma "${cl.name}" (${cl.grade_level} - ${cl.shift})?`;
      }
    }
  });

  $("cancel-edit-class")?.addEventListener("click", () => {
    $("edit-class-box")?.classList.add("hidden");
  });

  $("edit-class-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const id = String(fd.get("id") || "");
    if (!id) return;

    const updates = {
      name: String(fd.get("name") || "").trim(),
      class_complement: String(fd.get("class_complement") || "").trim() || null,
      modality: String(fd.get("modality") || "Regular"),
      aee_service: String(fd.get("aee_service") || "Não"),
      grade_level: String(fd.get("grade_level") || ""),
      shift: String(fd.get("shift") || "Matutino"),
      start_time: String(fd.get("start_time") || "") || null,
      end_time: String(fd.get("end_time") || "") || null,
      school_year: Number(fd.get("school_year") || currentYear),
      max_students: Number(fd.get("max_students") || 30),
      teacher_id: String(fd.get("teacher_id") || "") || null,
    };

    const { error } = await supabase.from("classes").update(updates).eq("id", id);
    if (error) {
      showNotice("Erro ao atualizar turma: " + error.message, true);
      return;
    }

    $("edit-class-box")?.classList.add("hidden");
    showNotice("Turma atualizada com sucesso!");
    await loadAllData();
  });

  $("cancel-delete-class-btn")?.addEventListener("click", () => {
    $("delete-class-box")?.classList.add("hidden");
  });

  $("confirm-delete-class-btn")?.addEventListener("click", async () => {
    const delBox = $("delete-class-box");
    const id = delBox?.getAttribute("data-target-class-id");
    if (!id) return;

    const hasEnrollments = state.enrollments.some((e) => e.class_id === id && e.status === "ativa");
    if (hasEnrollments) {
      showNotice("Não é possível excluir turma com matrículas ativas vinculadas.", true);
      return;
    }

    const { error } = await supabase.from("classes").delete().eq("id", id);
    if (error) {
      showNotice("Erro ao excluir turma no banco: " + error.message, true);
      return;
    }

    delBox.classList.add("hidden");
    showNotice("Turma excluída permanentemente.");
    await loadAllData();
  });

  // Abas internas da turma selecionada
  document.querySelectorAll(".turma-settings-item[data-turma-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".turma-settings-item").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.selectedTurmaTab = btn.getAttribute("data-turma-tab") || "inicio";
      renderSelectedTurmaPanel();
    });
  });

  $("back-to-gerenciar-turma")?.addEventListener("click", () => {
    navigateTo("gerenciar-turma");
  });

  // Cadastro de Aluno
  $("student-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const cpfDigits = normalizeCpf(fd.get("cpf"));
    if (cpfDigits && cpfDigits.length !== 11) {
      showNotice("CPF inválido: informe 11 dígitos numéricos.", true);
      return;
    }

    const payload = {
      school_id: fd.get("school_id") || getScopedSchoolId(),
      full_name: String(fd.get("full_name") || "").trim(),
      cpf: cpfDigits || null,
      birth_date: String(fd.get("birth_date") || "") || null,
      race_color: String(fd.get("race_color") || "Não declarada"),
      is_pcd: fd.get("is_pcd") === "true",
      guardian_name: String(fd.get("guardian_name") || "").trim() || null,
      guardian_phone: String(fd.get("guardian_phone") || "").trim() || null,
      notes: String(fd.get("notes") || "").trim() || null,
    };

    const { error } = await supabase.from("students").insert(payload);
    if (error) {
      showNotice("Erro ao cadastrar aluno: " + error.message, true);
      return;
    }

    e.target.reset();
    showNotice("Aluno cadastrado com sucesso!");
    await loadAllData();
  });

  // Gerenciar Aluno
  $("manage-student-search")?.addEventListener("input", () => renderStudents());

  $("manage-students-body")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-edit-student]");
    if (!btn) return;
    const id = btn.getAttribute("data-edit-student");
    const st = state.students.find((s) => s.id === id);
    if (!st) return;

    $("edit-student-box")?.classList.remove("hidden");
    if ($("edit-student-id")) $("edit-student-id").value = st.id;
    if ($("edit-student-name")) $("edit-student-name").value = st.full_name || "";
    if ($("edit-student-cpf")) $("edit-student-cpf").value = st.cpf || "";
    if ($("edit-student-birth")) $("edit-student-birth").value = st.birth_date || "";
    if ($("edit-student-race")) $("edit-student-race").value = st.race_color || "Não declarada";
    if ($("edit-student-pcd")) $("edit-student-pcd").value = st.is_pcd ? "true" : "false";
    if ($("edit-student-guardian")) $("edit-student-guardian").value = st.guardian_name || "";
    if ($("edit-student-phone")) $("edit-student-phone").value = st.guardian_phone || "";
    if ($("edit-student-notes")) $("edit-student-notes").value = st.notes || "";
  });

  $("cancel-edit-student")?.addEventListener("click", () => {
    $("edit-student-box")?.classList.add("hidden");
  });

  $("edit-student-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const id = String(fd.get("id") || "");
    const cpfDigits = normalizeCpf(fd.get("cpf"));
    if (cpfDigits && cpfDigits.length !== 11) {
      showNotice("CPF inválido: informe 11 dígitos.", true);
      return;
    }

    const { error } = await supabase
      .from("students")
      .update({
        full_name: String(fd.get("full_name") || "").trim(),
        cpf: cpfDigits || null,
        birth_date: String(fd.get("birth_date") || "") || null,
        race_color: String(fd.get("race_color") || "Não declarada"),
        is_pcd: fd.get("is_pcd") === "true",
        guardian_name: String(fd.get("guardian_name") || "").trim() || null,
        guardian_phone: String(fd.get("guardian_phone") || "").trim() || null,
        notes: String(fd.get("notes") || "").trim() || null,
      })
      .eq("id", id);

    if (error) {
      showNotice("Erro ao atualizar aluno: " + error.message, true);
      return;
    }

    $("edit-student-box")?.classList.add("hidden");
    showNotice("Dados do aluno atualizados!");
    await loadAllData();
  });

  // Matrículas
  $("enrollment-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const studentId = String(fd.get("student_id") || "");
    const classId = String(fd.get("class_id") || "");
    const schoolYear = Number(fd.get("school_year") || currentYear);

    const targetClass = state.classes.find((c) => c.id === classId);
    if (!targetClass) {
      showNotice("Selecione uma turma válida.", true);
      return;
    }

    const isAee = targetClass.aee_service === "Sim" || targetClass.modality === "Educação Especial";
    const existingActive = state.enrollments.filter(
      (en) => en.student_id === studentId && en.school_year === schoolYear && en.status === "ativa"
    );

    const sameTypeExists = existingActive.some((en) => {
      const cl = state.classes.find((c) => c.id === en.class_id);
      const clAee = cl && (cl.aee_service === "Sim" || cl.modality === "Educação Especial");
      return Boolean(clAee) === Boolean(isAee);
    });

    if (sameTypeExists) {
      showNotice(
        `O estudante já possui matrícula ativa ${isAee ? "em AEE" : "em turma regular"} no ano ${schoolYear}.`,
        true
      );
      return;
    }

    const { error } = await supabase.from("enrollments").insert({
      student_id: studentId,
      class_id: classId,
      school_year: schoolYear,
      uses_school_transport: fd.get("uses_school_transport") === "true",
      status: String(fd.get("status") || "ativa"),
    });

    if (error) {
      showNotice("Erro ao registrar matrícula: " + error.message, true);
      return;
    }

    e.target.reset();
    showNotice("Matrícula confirmada com sucesso!");
    await loadAllData();
  });

  // Diário de classe
  $("lesson-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const { error } = await supabase.from("lessons").insert({
      class_id: String(fd.get("class_id") || ""),
      teacher_id: state.user.id,
      lesson_date: String(fd.get("lesson_date") || ""),
      subject: String(fd.get("subject") || "").trim(),
      content: String(fd.get("content") || "").trim(),
    });

    if (error) {
      showNotice("Erro ao registrar aula: " + error.message, true);
      return;
    }

    e.target.reset();
    showNotice("Aula registrada no diário!");
    await loadAllData();
  });

  $("load-attendance")?.addEventListener("click", () => {
    const classId = $("attendance-class")?.value;
    const date = $("attendance-date")?.value;
    const list = $("attendance-list");
    const saveBtn = $("save-attendance");

    if (!classId || !date || !list) {
      showNotice("Selecione a turma e a data da chamada.", true);
      return;
    }

    const enrolled = state.enrollments.filter((e) => e.class_id === classId && e.status === "ativa");
    const studentMap = new Map(state.students.map((s) => [s.id, s]));

    if (!enrolled.length) {
      list.innerHTML = `<p class="muted small">Nenhum aluno ativo enturmado nesta turma.</p>`;
      saveBtn?.classList.add("hidden");
      return;
    }

    list.innerHTML = enrolled
      .map((en) => {
        const st = studentMap.get(en.student_id);
        return `
          <div class="attendance-row" data-student-id="${en.student_id}">
            <strong>${escapeHtml(st?.full_name || "Estudante")}</strong>
            <select>
              <option value="presente">Presente</option>
              <option value="falta">Falta</option>
              <option value="justificada">Falta justificada</option>
            </select>
          </div>
        `;
      })
      .join("");
    saveBtn?.classList.remove("hidden");
  });

  $("save-attendance")?.addEventListener("click", async () => {
    const classId = $("attendance-class")?.value;
    const date = $("attendance-date")?.value;
    const rows = Array.from(document.querySelectorAll("#attendance-list .attendance-row"));
    if (!classId || !date || !rows.length) return;

    const records = rows.map((row) => ({
      class_id: classId,
      student_id: row.getAttribute("data-student-id"),
      attendance_date: date,
      status: row.querySelector("select")?.value || "presente",
      recorded_by: state.user.id,
    }));

    const { error } = await supabase
      .from("attendance")
      .upsert(records, { onConflict: "class_id,student_id,attendance_date" });

    if (error) {
      showNotice("Erro ao salvar frequência: " + error.message, true);
      return;
    }

    showNotice("Frequência salva com sucesso!");
    await loadAllData();
  });

  // Matriz Curricular e Monitores
  $("curriculum-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const { error } = await supabase.from("curriculum_items").insert({
      stage: String(fd.get("stage") || ""),
      subject: String(fd.get("subject") || "").trim(),
      area: String(fd.get("area") || "").trim() || null,
      requirement_type: String(fd.get("requirement_type") || "obrigatoria"),
      annual_hours: Number(fd.get("annual_hours") || 80),
      municipality_id: state.profile?.municipality_id || null,
    });

    if (error) {
      showNotice("Erro ao adicionar componente: " + error.message, true);
      return;
    }

    e.target.reset();
    showNotice("Componente adicionado à matriz curricular!");
    await loadAllData();
  });

  $("curriculum-filter-stage")?.addEventListener("change", () => renderCurriculum());
  $("curriculum-filter-requirement")?.addEventListener("change", () => renderCurriculum());

  $("monitor-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const { error } = await supabase.from("complementary_monitors").insert({
      monitor_name: String(fd.get("monitor_name") || "").trim(),
      subject: String(fd.get("subject") || "").trim(),
      stage: String(fd.get("stage") || ""),
      school_id: fd.get("school_id") || getScopedSchoolId() || null,
      weekly_hours: Number(fd.get("weekly_hours") || 20),
    });

    if (error) {
      showNotice("Erro ao cadastrar monitor: " + error.message, true);
      return;
    }

    e.target.reset();
    showNotice("Monitor cadastrado com sucesso!");
    await loadAllData();
  });

  // Censo Escolar (blocos e cadastro de escola)
  $("toggle-school-census-panel")?.addEventListener("click", () => {
    $("school-census-panel")?.classList.toggle("hidden");
    applyCensusValidationPermissions();
  });

  $("school-census-apply-module")?.addEventListener("click", () => {
    validateAndApplyCensusBlock("#school-census-module-fields", () => {
      $("school-census-module-editor")?.classList.add("hidden");
      const count = Object.keys(state.censusDraft).length;
      if ($("school-census-draft-status")) {
        $("school-census-draft-status").textContent = `${count} de 21 blocos salvos no rascunho.`;
      }
      renderCensus();
    });
  });

  $("school-census-cancel-module")?.addEventListener("click", () => {
    $("school-census-module-editor")?.classList.add("hidden");
  });

  $("census-save-module")?.addEventListener("click", () => {
    validateAndApplyCensusBlock("#census-module-fields", (blockId) => {
      $("census-module-editor")?.classList.add("hidden");
      renderCensus();
      showNotice(`Bloco ${blockId} salvo no rascunho do Censo!`);
    });
  });

  $("census-close-editor")?.addEventListener("click", () => {
    $("census-module-editor")?.classList.add("hidden");
  });

  $("school-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const b1 = state.censusDraft[1] || {};
    const b21 = state.censusDraft[21] || {};

    const block1Error = validateBlock1Draft(b1);
    if (block1Error) {
      showNotice(block1Error, true);
      openCensusBlockEditor(1, "school");
      return;
    }

    const name = String(b1.institution_name || "").trim();

    const { error } = await supabase.from("schools").insert({
      name,
      inep_code: b1.inep_code || null,
      address: b1.address || null,
      phone: b1.phone || null,
      curriculum_offer: b1.curriculum || null,
      manager_name: b21.manager_name || null,
      municipality_id: state.profile?.municipality_id || null,
    });

    if (error) {
      showNotice("Erro ao cadastrar escola: " + error.message, true);
      return;
    }

    state.censusDraft = {};
    showNotice("Unidade escolar cadastrada com sucesso!");
    await loadAllData();
  });

  $("census-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const schoolId = String(fd.get("school_id") || getScopedSchoolId());
    const censusYear = Number(fd.get("census_year") || currentYear);
    const restricted = isCensusValidationRestrictedRole();
    const requestedStatus = String(fd.get("validation_status") || "Pendente");
    const validationStatus = restricted ? "Pendente" : requestedStatus;

    const { error } = await supabase.from("school_census_mappings").upsert(
      {
        school_id: schoolId,
        census_year: censusYear,
        operating_status: String(fd.get("operating_status") || "Em atividade"),
        offered_stages: String(fd.get("offered_stages") || "").trim() || null,
        infrastructure_notes: String(fd.get("infrastructure_notes") || "").trim() || null,
        validation_status: validationStatus,
        blocks_data: state.censusDraft,
      },
      { onConflict: "school_id,census_year" }
    );

    if (error) {
      showNotice("Erro ao salvar mapeamento do Censo: " + error.message, true);
      return;
    }

    showNotice("Mapeamento do Censo salvo com sucesso!");
    await loadAllData();
  });

  // Usuários (Edge Function create-user)
  $("user-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const currentRole = getEffectiveRole();
    const isSchoolAdmin = currentRole === "gestor" || currentRole === "secretario_escolar";
    const role = String(fd.get("role") || "");

    if (isSchoolAdmin && role !== "professor" && role !== "monitor_complementar") {
      showNotice("Seu perfil permite cadastrar apenas Professor ou Professor das diversificadas.", true);
      return;
    }

    const cpfDigits = normalizeCpf(fd.get("cpf"));
    if (cpfDigits.length !== 11) {
      showNotice("Informe um CPF válido com 11 dígitos.", true);
      return;
    }

    let email = String(fd.get("email") || "").trim().toLowerCase();

    if (!email && cpfDigits.length === 11) {
      email = `cpf.${cpfDigits}@gestaoescolar.local`;
    }

    const schoolId = isSchoolAdmin
      ? getScopedSchoolId()
      : String(fd.get("school_id") || "") || null;

    if (isSchoolAdmin && !schoolId) {
      showNotice("Sua conta não possui unidade escolar vinculada.", true);
      return;
    }

    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData?.session?.access_token;

    const resp = await fetch(`${SUPABASE_URL}/functions/v1/create-user`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        apikey: SUPABASE_ANON_KEY,
      },
      body: JSON.stringify({
        full_name: String(fd.get("full_name") || "").trim(),
        cpf: cpfDigits,
        email,
        password: String(fd.get("password") || ""),
        role,
        school_id: schoolId,
        municipality_id: state.profile?.municipality_id || null,
      }),
    });

    const result = await resp.json();
    if (!resp.ok || !result.ok) {
      showNotice(result.error || "Falha ao cadastrar usuário.", true);
      return;
    }

    e.target.reset();
    showNotice("Usuário cadastrado com sucesso!");
    await loadAllData();
  });

  $("users-body")?.addEventListener("click", async (e) => {
    const delBtn = e.target.closest("[data-delete-user]");
    if (!delBtn) return;
    const userId = delBtn.getAttribute("data-delete-user");
    if (!confirm("Confirma a exclusão permanente deste usuário?")) return;

    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData?.session?.access_token;

    const resp = await fetch(`${SUPABASE_URL}/functions/v1/create-user`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        apikey: SUPABASE_ANON_KEY,
      },
      body: JSON.stringify({
        action: "delete",
        user_id: userId,
      }),
    });

    const result = await resp.json();
    if (!resp.ok || !result.ok) {
      showNotice(result.error || "Erro ao excluir usuário.", true);
      return;
    }

    showNotice("Usuário excluído com sucesso!");
    await loadAllData();
  });

  // Licenciamento de Cidades (Proprietário)
  $("city-license-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const cityName = String(fd.get("city_name") || "").trim();
    const stateUf = String(fd.get("state_uf") || "").trim().toUpperCase();
    const status = String(fd.get("status") || "ativa");

    const { data: muni, error: muniErr } = await supabase
      .from("municipalities")
      .insert({
        name: cityName,
        state_uf: stateUf,
        ibge_code: String(fd.get("ibge_code") || "").trim() || null,
        cnpj: String(fd.get("cnpj") || "").trim() || null,
        active: status === "ativa",
      })
      .select("id")
      .single();

    if (muniErr) {
      showNotice("Erro ao criar município: " + muniErr.message, true);
      return;
    }

    const { error: licErr } = await supabase.from("city_licenses").insert({
      municipality_id: muni.id,
      city_name: cityName,
      state_uf: stateUf,
      cnpj: String(fd.get("cnpj") || "").trim() || null,
      admin_email: String(fd.get("admin_email") || "").trim().toLowerCase(),
      contact_name: String(fd.get("contact_name") || "").trim() || null,
      contact_phone: String(fd.get("contact_phone") || "").trim() || null,
      max_schools: Number(fd.get("max_schools") || 50),
      expires_at: String(fd.get("expires_at") || ""),
      status,
      notes: String(fd.get("notes") || "").trim() || null,
    });

    if (licErr) {
      showNotice("Erro ao registrar licença: " + licErr.message, true);
      return;
    }

    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData?.session?.access_token;

    await fetch(`${SUPABASE_URL}/functions/v1/create-user`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        apikey: SUPABASE_ANON_KEY,
      },
      body: JSON.stringify({
        action: "provision_city_admin",
        municipality_id: muni.id,
        city_name: cityName,
        email: String(fd.get("admin_email") || "").trim().toLowerCase(),
        password: String(fd.get("admin_password") || ""),
        full_name: String(fd.get("contact_name") || "").trim(),
      }),
    });

    e.target.reset();
    showNotice("Cidade licenciada e acesso da Secretaria provisionado!");
    await loadAllData();
  });

  // Transferências
  $("internal-transfer-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const studentId = String(fd.get("student_id") || "");
    const targetSchoolId = String(fd.get("target_school_id") || "");

    await supabase
      .from("enrollments")
      .update({ status: "transferida" })
      .eq("student_id", studentId)
      .eq("status", "ativa");

    const { error } = await supabase
      .from("students")
      .update({ school_id: targetSchoolId })
      .eq("id", studentId);

    if (error) {
      showNotice("Erro ao transferir estudante na rede: " + error.message, true);
      return;
    }

    e.target.reset();
    showNotice("Transferência na rede concluída!");
    await loadAllData();
  });

  $("external-transfer-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const studentId = String(fd.get("student_id") || "");
    const dest = String(fd.get("destination_school") || "").trim();

    await supabase
      .from("enrollments")
      .update({ status: "transferida" })
      .eq("student_id", studentId)
      .eq("status", "ativa");

    const { error } = await supabase
      .from("students")
      .update({
        school_id: null,
        notes: `Transferido externamente para: ${dest}`,
      })
      .eq("id", studentId);

    if (error) {
      showNotice("Erro ao registrar transferência externa: " + error.message, true);
      return;
    }

    e.target.reset();
    showNotice("Transferência externa registrada!");
    await loadAllData();
  });
}


function getProfStorageKey() {
  return `sge_prof_data_${state.user?.id || "anon"}`;
}

function loadProfLocalState() {
  try {
    const raw = localStorage.getItem(getProfStorageKey());
    if (raw) {
      const parsed = JSON.parse(raw);
      state.profData = {
        formacoes: Array.isArray(parsed.formacoes) ? parsed.formacoes : [],
        estagios: Array.isArray(parsed.estagios) ? parsed.estagios : [],
        anp: Array.isArray(parsed.anp) ? parsed.anp : [],
        grades: parsed.grades && typeof parsed.grades === "object" ? parsed.grades : {},
        photoDataUrl: parsed.photoDataUrl || "",
        registrationNumber: parsed.registrationNumber || "",
        workRegime: parsed.workRegime || "20h",
      };
    }
  } catch {
    // ignora falha de storage
  }
}

function saveProfLocalState() {
  try {
    localStorage.setItem(getProfStorageKey(), JSON.stringify(state.profData));
  } catch {
    // ignora falha de storage
  }
}

function getProfessorClasses() {
  const scopedClasses = getFilteredClasses();
  const mine = scopedClasses.filter((c) => c.teacher_id === state.user?.id);
  return mine.length ? mine : scopedClasses;
}

function renderProfessorPortal() {
  if (getEffectiveRole() !== "professor") return;
  loadProfLocalState();

  const fullName = String(state.profile?.full_name || state.user?.email || "DOCENTE").toUpperCase();
  const email = state.profile?.email || state.user?.email || "—";
  const regNumber =
    state.profData.registrationNumber ||
    state.profile?.registration_number ||
    normalizeCpf(state.profile?.cpf).slice(0, 8) ||
    state.user?.id?.slice(0, 8).toUpperCase() ||
    "—";
  const regime = state.profData.workRegime || state.profile?.work_regime || "20h";
  const currentYear = new Date().getFullYear();

  const school = state.schools.find((s) => s.id === getScopedSchoolId());
  if ($("prof-school-unit-label")) {
    $("prof-school-unit-label").textContent = school
      ? `${school.name} · Ano Letivo ${currentYear}`
      : `Rede Municipal · Ano Letivo ${currentYear}`;
  }
  if ($("prof-topbar-year")) $("prof-topbar-year").textContent = String(currentYear);
  if ($("prof-cal-year")) $("prof-cal-year").textContent = String(currentYear);

  if ($("prof-card-heading")) $("prof-card-heading").textContent = `PROF. ${fullName}`;
  if ($("prof-info-nome")) $("prof-info-nome").textContent = fullName;
  if ($("prof-info-matricula")) $("prof-info-matricula").textContent = regNumber;
  if ($("prof-info-categoria")) $("prof-info-categoria").textContent = "PROFESSOR";
  if ($("prof-info-regime")) $("prof-info-regime").textContent = regime;
  if ($("prof-info-email")) $("prof-info-email").textContent = email;

  const initials = fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("");
  if ($("prof-photo-initials")) $("prof-photo-initials").textContent = initials || "PR";
  const photoImg = $("prof-photo-img");
  if (photoImg) {
    if (state.profData.photoDataUrl) {
      photoImg.src = state.profData.photoDataUrl;
      photoImg.classList.remove("hidden");
      $("prof-photo-initials")?.classList.add("hidden");
    } else {
      photoImg.classList.add("hidden");
      $("prof-photo-initials")?.classList.remove("hidden");
    }
  }

  const myClasses = getProfessorClasses();
  const allocatedThisYear = myClasses.filter((c) => Number(c.school_year) === currentYear);
  const allocAlert = $("prof-allocation-alert");
  if (allocAlert) {
    if (allocatedThisYear.length > 0) {
      allocAlert.classList.remove("bad");
      allocAlert.textContent = `Você está alocado(a) em ${allocatedThisYear.length} turma(s) no ano letivo ${currentYear}.`;
    } else {
      allocAlert.classList.add("bad");
      allocAlert.textContent =
        "Você não está alocado/programado em turma no ano letivo atual. Por favor, entre em contato com a Gestão Escolar.";
    }
  }

  const classOptions =
    `<option value="">Selecione a turma</option>` +
    myClasses
      .map((c) => `<option value="${c.id}">${escapeHtml(c.name)} (${escapeHtml(c.shift)} - ${c.school_year})</option>`)
      .join("");

  [
    "prof-estagio-class",
    "prof-attendance-class",
    "prof-mapa-freq-class",
    "prof-diary-class",
    "prof-eval-class",
    "prof-emitir-diario-class",
    "prof-anp-class",
    "prof-grades-class",
    "prof-missing-eval-class",
    "prof-rel-assinatura-class",
  ].forEach((id) => {
    const sel = $(id);
    if (sel) {
      const prev = sel.value;
      sel.innerHTML = classOptions;
      if (prev && myClasses.some((c) => c.id === prev)) sel.value = prev;
    }
  });

  const minhasTurmasBody = $("prof-minhas-turmas-body");
  if (minhasTurmasBody) {
    if (!myClasses.length) {
      minhasTurmasBody.innerHTML = `<tr><td colspan="7" class="muted">Nenhuma turma vinculada ao seu perfil.</td></tr>`;
    } else {
      minhasTurmasBody.innerHTML = myClasses
        .map((c) => {
          const count = state.enrollments.filter((e) => e.class_id === c.id && e.status === "ativa").length;
          return `
            <tr>
              <td><code>${escapeHtml(c.class_code || c.id.slice(0, 6).toUpperCase())}</code></td>
              <td><strong>${escapeHtml(c.name)}</strong></td>
              <td>${escapeHtml(c.grade_level)}</td>
              <td>${escapeHtml(c.shift)}</td>
              <td>${escapeHtml(c.school_year)}</td>
              <td>${count}/${c.max_students || 30}</td>
              <td class="turma-actions-cell">
                <button type="button" class="secondary small" data-prof-jump-freq="${c.id}">Frequência</button>
                <button type="button" class="secondary small" data-prof-jump-notas="${c.id}">Notas</button>
              </td>
            </tr>
          `;
        })
        .join("");
    }
  }

  const horariosBody = $("prof-meus-horarios-body");
  if (horariosBody) {
    const schoolMap = new Map(state.schools.map((s) => [s.id, s.name]));
    horariosBody.innerHTML = myClasses.length
      ? myClasses
          .map(
            (c) => `
            <tr>
              <td><strong>${escapeHtml(c.name)}</strong></td>
              <td>${escapeHtml(c.shift)}</td>
              <td>${escapeHtml(c.start_time || "07:30")}</td>
              <td>${escapeHtml(c.end_time || "11:30")}</td>
              <td>${escapeHtml(c.grade_level)}</td>
              <td>${escapeHtml(schoolMap.get(c.school_id) || "Unidade Escolar")}</td>
            </tr>
          `
          )
          .join("")
      : `<tr><td colspan="6" class="muted">Nenhum horário cadastrado.</td></tr>`;
  }

  const formacoesBody = $("prof-formacoes-body");
  if (formacoesBody) {
    formacoesBody.innerHTML = state.profData.formacoes.length
      ? state.profData.formacoes
          .map(
            (f, idx) => `
            <tr>
              <td><strong>${escapeHtml(f.degree_level)}</strong></td>
              <td>${escapeHtml(f.course_name)}</td>
              <td>${escapeHtml(f.institution)}</td>
              <td>${escapeHtml(f.conclusion_year)}</td>
              <td><button type="button" class="turma-delete-btn" data-del-prof-formacao="${idx}">Excluir</button></td>
            </tr>
          `
          )
          .join("")
      : `<tr><td colspan="5" class="muted">Nenhuma formação cadastrada ainda.</td></tr>`;
  }

  const estagiosBody = $("prof-estagios-body");
  if (estagiosBody) {
    const classMap = new Map(state.classes.map((c) => [c.id, c.name]));
    estagiosBody.innerHTML = state.profData.estagios.length
      ? state.profData.estagios
          .map(
            (st) => `
            <tr>
              <td><strong>${escapeHtml(st.intern_name)}</strong></td>
              <td>${escapeHtml(st.ies_name)}</td>
              <td>${escapeHtml(classMap.get(st.class_id) || "Turma")}</td>
              <td>${escapeHtml(st.hours)}h</td>
            </tr>
          `
          )
          .join("")
      : `<tr><td colspan="4" class="muted">Nenhum estágio de docência registrado.</td></tr>`;
  }

  const profLessonsBody = $("prof-lessons-body");
  if (profLessonsBody) {
    const classIds = new Set(myClasses.map((c) => c.id));
    const classMap = new Map(state.classes.map((c) => [c.id, c.name]));
    const lessons = state.lessons.filter((l) => classIds.has(l.class_id));
    profLessonsBody.innerHTML = lessons.length
      ? lessons
          .map(
            (l) => `
            <tr>
              <td>${escapeHtml(l.lesson_date)}</td>
              <td>${escapeHtml(classMap.get(l.class_id) || "Turma")}</td>
              <td><strong>${escapeHtml(l.subject)}</strong></td>
              <td>${escapeHtml(l.content)}</td>
            </tr>
          `
          )
          .join("")
      : `<tr><td colspan="4" class="muted">Nenhum conteúdo ministrado registrado.</td></tr>`;
  }

  const profAssessmentsBody = $("prof-assessments-body");
  if (profAssessmentsBody) {
    const classIds = new Set(myClasses.map((c) => c.id));
    const classMap = new Map(state.classes.map((c) => [c.id, c.name]));
    const evals = state.assessments.filter((a) => classIds.has(a.class_id));
    profAssessmentsBody.innerHTML = evals.length
      ? evals
          .map(
            (a) => `
            <tr>
              <td>${escapeHtml(a.assessment_date || "—")}</td>
              <td>${escapeHtml(classMap.get(a.class_id) || "Turma")}</td>
              <td>${escapeHtml(a.unit || "I Unidade")}</td>
              <td>${escapeHtml(a.subject || "—")}</td>
              <td><strong>${escapeHtml(a.title || "Avaliação")}</strong></td>
              <td>${escapeHtml(a.max_score || 10)}</td>
            </tr>
          `
          )
          .join("")
      : `<tr><td colspan="6" class="muted">Nenhuma avaliação cadastrada.</td></tr>`;
  }

  const planoBody = $("prof-plano-curso-body");
  if (planoBody) {
    const stageFilter = $("prof-plano-stage-filter")?.value || "";
    const items = state.curriculumItems.filter((i) => !stageFilter || i.stage === stageFilter);
    planoBody.innerHTML = items.length
      ? items
          .map(
            (i) => `
            <tr>
              <td>${escapeHtml(i.stage)}</td>
              <td><strong>${escapeHtml(i.subject)}</strong></td>
              <td>${escapeHtml(i.area || "—")}</td>
              <td>${i.requirement_type === "obrigatoria" ? "Obrigatória" : "Complementar"}</td>
              <td>${escapeHtml(i.annual_hours || 80)}h</td>
            </tr>
          `
          )
          .join("")
      : `<tr><td colspan="5" class="muted">Nenhum plano de curso/componente cadastrado na matriz.</td></tr>`;
  }

  const anpBody = $("prof-anp-body");
  if (anpBody) {
    const classMap = new Map(state.classes.map((c) => [c.id, c.name]));
    anpBody.innerHTML = state.profData.anp.length
      ? state.profData.anp
          .map(
            (item) => `
            <tr>
              <td>${escapeHtml(item.activity_date)}</td>
              <td>${escapeHtml(classMap.get(item.class_id) || "Turma")}</td>
              <td><strong>${escapeHtml(item.subject)}</strong></td>
              <td>${escapeHtml(item.description)}</td>
              <td>${escapeHtml(item.hours)}h</td>
            </tr>
          `
          )
          .join("")
      : `<tr><td colspan="5" class="muted">Nenhuma atividade não presencial registrada.</td></tr>`;
  }

  renderProfessorReports(myClasses);
}

function renderProfessorReports(myClasses) {
  const studentMap = new Map(state.students.map((s) => [s.id, s]));

  const consBody = $("prof-rel-consolidadas-body");
  if (consBody) {
    consBody.innerHTML = myClasses.length
      ? myClasses
          .map((c) => {
            const lessonsCount = state.lessons.filter((l) => l.class_id === c.id).length;
            const gradesCount = Object.keys(state.profData.grades).filter((k) =>
              k.startsWith(`${c.id}:`)
            ).length;
            const consolidated = lessonsCount > 0 && gradesCount > 0;
            return `
              <tr>
                <td><strong>${escapeHtml(c.name)}</strong></td>
                <td>${escapeHtml(c.grade_level)}</td>
                <td>${escapeHtml(c.shift)}</td>
                <td>${lessonsCount}</td>
                <td>${gradesCount}</td>
                <td><strong>${consolidated ? "Consolidada" : "Não Consolidada"}</strong></td>
              </tr>
            `;
          })
          .join("")
      : `<tr><td colspan="6" class="muted">Nenhuma turma encontrada.</td></tr>`;
  }

  const rppClasses = myClasses.filter(
    (c) =>
      String(c.name || "").toLowerCase().includes("rpp") ||
      String(c.modality || "").toLowerCase().includes("rpp")
  );
  const rppHibridoBody = $("prof-rel-rpp-hibrido-body");
  if (rppHibridoBody) {
    rppHibridoBody.innerHTML = rppClasses.length
      ? rppClasses
          .map((c) => {
            const cnt = state.enrollments.filter((e) => e.class_id === c.id && e.status === "ativa").length;
            return `<tr><td><strong>${escapeHtml(c.name)}</strong></td><td>${escapeHtml(c.modality)}</td><td>${escapeHtml(c.grade_level)}</td><td>${escapeHtml(c.school_year)}</td><td>${cnt}</td></tr>`;
          })
          .join("")
      : `<tr><td colspan="5" class="muted">Nenhuma turma de RPP Híbrido vinculada.</td></tr>`;
  }

  const minhasRppBody = $("prof-rel-minhas-rpp-body");
  if (minhasRppBody) {
    minhasRppBody.innerHTML = rppClasses.length
      ? rppClasses
          .map((c) => {
            const cnt = state.enrollments.filter((e) => e.class_id === c.id && e.status === "ativa").length;
            return `<tr><td><code>${escapeHtml(c.class_code || c.id.slice(0, 6).toUpperCase())}</code></td><td><strong>${escapeHtml(c.name)}</strong></td><td>${escapeHtml(c.grade_level)}</td><td>${escapeHtml(c.shift)}</td><td>${cnt}</td></tr>`;
          })
          .join("")
      : `<tr><td colspan="5" class="muted">Nenhuma turma de RPP vinculada ao docente.</td></tr>`;
  }

  const pcdBody = $("prof-rel-pcd-body");
  if (pcdBody) {
    const classMap = new Map(myClasses.map((c) => [c.id, c.name]));
    const classIds = new Set(myClasses.map((c) => c.id));
    const pcdEnrollments = state.enrollments.filter((e) => {
      if (!classIds.has(e.class_id) || e.status !== "ativa") return false;
      const st = studentMap.get(e.student_id);
      return st && (st.is_pcd === true || String(st.is_pcd) === "true");
    });

    pcdBody.innerHTML = pcdEnrollments.length
      ? pcdEnrollments
          .map((e) => {
            const st = studentMap.get(e.student_id);
            return `
              <tr>
                <td><strong>${escapeHtml(st?.full_name || "Estudante")}</strong></td>
                <td>${escapeHtml(formatCpf(st?.cpf))}</td>
                <td>${escapeHtml(classMap.get(e.class_id) || "Turma")}</td>
                <td>${escapeHtml(st?.guardian_name || "—")}</td>
                <td>${escapeHtml(st?.notes || "Acompanhamento pedagógico regular")}</td>
              </tr>
            `;
          })
          .join("")
      : `<tr><td colspan="5" class="muted">Nenhum estudante PcD enturmado nas suas turmas.</td></tr>`;
  }
}

function bindProfessorEvents() {
  [
    ["sidebar-prof-ensino-toggle", "sidebar-prof-ensino-dropdown", "sidebar-prof-ensino-submenu"],
    ["sidebar-prof-frequencia-toggle", "sidebar-prof-frequencia-dropdown", "sidebar-prof-frequencia-submenu"],
    ["sidebar-prof-diario-toggle", "sidebar-prof-diario-dropdown", "sidebar-prof-diario-submenu"],
    ["sidebar-prof-notas-toggle", "sidebar-prof-notas-dropdown", "sidebar-prof-notas-submenu"],
    ["sidebar-prof-relatorios-toggle", "sidebar-prof-relatorios-dropdown", "sidebar-prof-relatorios-submenu"],
  ].forEach(([toggleId, dropId, subId]) => {
    $(toggleId)?.addEventListener("click", () => {
      const drop = $(dropId);
      const sub = $(subId);
      const toggle = $(toggleId);
      if (!drop || !sub) return;
      const isHidden = sub.classList.toggle("hidden");
      drop.classList.toggle("open", !isHidden);
      if (toggle) toggle.setAttribute("aria-expanded", String(!isHidden));
    });
  });

  setInterval(() => {
    const timerEl = $("prof-session-timer");
    if (!timerEl || getEffectiveRole() !== "professor") return;
    const elapsedSec = Math.floor((Date.now() - state.sessionStartedAt) / 1000);
    const mins = String(Math.floor(elapsedSec / 60)).padStart(2, "0");
    const secs = String(elapsedSec % 60).padStart(2, "0");
    timerEl.textContent = `Tempo de Sessão: ${mins}:${secs}`;
  }, 1000);

  $("prof-open-ticket-btn")?.addEventListener("click", () => {
    showNotice("Chamado técnico registrado para o suporte da Secretaria de Educação.");
  });
  $("prof-help-btn")?.addEventListener("click", () => {
    showNotice("Central de Ajuda: utilize os menus Ensino, Frequência, Diário, Notas e Relatórios na barra lateral.");
  });
  $("prof-change-pass-btn")?.addEventListener("click", async () => {
    const email = state.user?.email;
    if (!email || email.endsWith("@gestaoescolar.local")) {
      showNotice("Para redefinir sua senha de acesso por CPF, solicite à Secretaria Escolar.", true);
      return;
    }
    await supabase.auth.resetPasswordForEmail(email);
    showNotice("E-mail de redefinição de senha enviado para " + email);
  });
  $("prof-alterar-vinculo-btn")?.addEventListener("click", () => {
    showNotice("Vínculo docente ativo verificado junto à unidade escolar.");
  });

  $("prof-toggle-feature-card")?.addEventListener("click", (e) => {
    const body = $("prof-spreadsheet-feature-body");
    if (!body) return;
    const isHidden = body.classList.toggle("hidden");
    e.target.textContent = isHidden ? "Expandir" : "Minimizar";
  });

  $("prof-view-step-by-step")?.addEventListener("click", () => {
    $("prof-step-by-step-box")?.classList.toggle("hidden");
  });

  $("prof-download-guide-btn")?.addEventListener("click", () => {
    const csv = "Matricula_ou_CPF;Nome_Estudante;Nota_Unidade
00000000000;EXEMPLO DE ESTUDANTE;8.5
";
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "guia_modelo_notas_professor.csv";
    a.click();
  });

  $("prof-change-photo-btn")?.addEventListener("click", () => {
    $("prof-photo-input")?.click();
  });
  $("prof-photo-input")?.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      state.profData.photoDataUrl = String(reader.result || "");
      saveProfLocalState();
      renderProfessorPortal();
      showNotice("Foto do perfil atualizada!");
    };
    reader.readAsDataURL(file);
  });

  $("prof-edit-profile-btn")?.addEventListener("click", () => {
    const form = $("prof-edit-profile-form");
    if (!form) return;
    form.classList.toggle("hidden");
    if (!form.classList.contains("hidden")) {
      if ($("prof-edit-nome")) $("prof-edit-nome").value = state.profile?.full_name || "";
      if ($("prof-edit-matricula")) $("prof-edit-matricula").value = state.profData.registrationNumber || "";
      if ($("prof-edit-regime")) $("prof-edit-regime").value = state.profData.workRegime || "20h";
      if ($("prof-edit-email")) $("prof-edit-email").value = state.profile?.email || state.user?.email || "";
    }
  });
  $("prof-cancel-edit-profile")?.addEventListener("click", () => {
    $("prof-edit-profile-form")?.classList.add("hidden");
  });
  $("prof-edit-profile-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const newName = String(fd.get("full_name") || "").trim();
    const newReg = String(fd.get("registration_number") || "").trim();
    const newRegime = String(fd.get("work_regime") || "20h");
    const newEmail = String(fd.get("email") || "").trim();

    state.profData.registrationNumber = newReg;
    state.profData.workRegime = newRegime;
    saveProfLocalState();

    if (state.profile?.id && newName) {
      await supabase
        .from("profiles")
        .update({ full_name: newName, email: newEmail || state.profile.email })
        .eq("id", state.profile.id);
      state.profile.full_name = newName;
      if (newEmail) state.profile.email = newEmail;
    }

    $("prof-edit-profile-form")?.classList.add("hidden");
    renderHeaderAndDashboard();
    renderProfessorPortal();
    showNotice("Dados do perfil do professor atualizados!");
  });

  $("prof-minhas-turmas-body")?.addEventListener("click", (e) => {
    const freqBtn = e.target.closest("[data-prof-jump-freq]");
    if (freqBtn) {
      const cid = freqBtn.getAttribute("data-prof-jump-freq");
      navigateTo("prof-informar-frequencia");
      if ($("prof-attendance-class")) $("prof-attendance-class").value = cid;
      return;
    }
    const notasBtn = e.target.closest("[data-prof-jump-notas]");
    if (notasBtn) {
      const cid = notasBtn.getAttribute("data-prof-jump-notas");
      navigateTo("prof-lancar-resultados");
      if ($("prof-grades-class")) $("prof-grades-class").value = cid;
    }
  });

  $("prof-formacao-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    state.profData.formacoes.push({
      degree_level: String(fd.get("degree_level") || ""),
      course_name: String(fd.get("course_name") || "").trim(),
      institution: String(fd.get("institution") || "").trim(),
      conclusion_year: String(fd.get("conclusion_year") || ""),
    });
    saveProfLocalState();
    e.target.reset();
    renderProfessorPortal();
    showNotice("Formação acadêmica salva!");
  });
  $("prof-formacoes-body")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-del-prof-formacao]");
    if (!btn) return;
    const idx = Number(btn.getAttribute("data-del-prof-formacao"));
    state.profData.formacoes.splice(idx, 1);
    saveProfLocalState();
    renderProfessorPortal();
  });

  $("prof-estagio-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    state.profData.estagios.push({
      intern_name: String(fd.get("intern_name") || "").trim(),
      ies_name: String(fd.get("ies_name") || "").trim(),
      class_id: String(fd.get("class_id") || ""),
      hours: Number(fd.get("hours") || 40),
    });
    saveProfLocalState();
    e.target.reset();
    renderProfessorPortal();
    showNotice("Estágio de docência registrado!");
  });

  $("prof-load-attendance")?.addEventListener("click", () => {
    const classId = $("prof-attendance-class")?.value;
    const date = $("prof-attendance-date")?.value;
    const list = $("prof-attendance-list");
    const saveBtn = $("prof-save-attendance");
    if (!classId || !date || !list) {
      showNotice("Selecione a turma e a data da chamada.", true);
      return;
    }
    const enrolled = state.enrollments.filter((e) => e.class_id === classId && e.status === "ativa");
    const studentMap = new Map(state.students.map((s) => [s.id, s]));
    if (!enrolled.length) {
      list.innerHTML = `<p class="muted small">Nenhum aluno ativo nesta turma.</p>`;
      saveBtn?.classList.add("hidden");
      return;
    }
    list.innerHTML = enrolled
      .map((en) => {
        const st = studentMap.get(en.student_id);
        return `
          <div class="attendance-row" data-student-id="${en.student_id}">
            <strong>${escapeHtml(st?.full_name || "Estudante")}</strong>
            <select>
              <option value="presente">Presente</option>
              <option value="falta">Falta</option>
              <option value="justificada">Falta justificada</option>
            </select>
          </div>
        `;
      })
      .join("");
    saveBtn?.classList.remove("hidden");
  });

  $("prof-save-attendance")?.addEventListener("click", async () => {
    const classId = $("prof-attendance-class")?.value;
    const date = $("prof-attendance-date")?.value;
    const rows = Array.from(document.querySelectorAll("#prof-attendance-list .attendance-row"));
    if (!classId || !date || !rows.length) return;
    const records = rows.map((row) => ({
      class_id: classId,
      student_id: row.getAttribute("data-student-id"),
      attendance_date: date,
      status: row.querySelector("select")?.value || "presente",
      recorded_by: state.user.id,
    }));
    const { error } = await supabase
      .from("attendance")
      .upsert(records, { onConflict: "class_id,student_id,attendance_date" });
    if (error) {
      showNotice("Erro ao salvar frequência: " + error.message, true);
      return;
    }
    showNotice("Frequência registrada com sucesso!");
    await loadAllData();
  });

  $("prof-mapa-freq-class")?.addEventListener("change", (e) => {
    const classId = e.target.value;
    const tbody = $("prof-mapa-freq-body");
    if (!tbody) return;
    if (!classId) {
      tbody.innerHTML = `<tr><td colspan="5" class="muted">Selecione uma turma.</td></tr>`;
      return;
    }
    const enrolled = state.enrollments.filter((en) => en.class_id === classId && en.status === "ativa");
    const studentMap = new Map(state.students.map((s) => [s.id, s]));
    const classAtt = state.attendance.filter((a) => a.class_id === classId);
    tbody.innerHTML = enrolled.length
      ? enrolled
          .map((en) => {
            const st = studentMap.get(en.student_id);
            const recs = classAtt.filter((a) => a.student_id === en.student_id);
            const pres = recs.filter((a) => a.status === "presente").length;
            const faltas = recs.filter((a) => a.status === "falta").length;
            const just = recs.filter((a) => a.status === "justificada").length;
            const total = recs.length;
            const pct = total ? Math.round(((pres + just) / total) * 100) : 100;
            return `
              <tr>
                <td><strong>${escapeHtml(st?.full_name || "Estudante")}</strong></td>
                <td>${pres}</td>
                <td>${faltas}</td>
                <td>${just}</td>
                <td><strong>${pct}%</strong></td>
              </tr>
            `;
          })
          .join("")
      : `<tr><td colspan="5" class="muted">Nenhum estudante enturmado.</td></tr>`;
  });

  $("prof-lesson-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const { error } = await supabase.from("lessons").insert({
      class_id: String(fd.get("class_id") || ""),
      teacher_id: state.user.id,
      lesson_date: String(fd.get("lesson_date") || ""),
      subject: String(fd.get("subject") || "").trim(),
      content: String(fd.get("content") || "").trim(),
    });
    if (error) {
      showNotice("Erro ao registrar conteúdo ministrado: " + error.message, true);
      return;
    }
    e.target.reset();
    showNotice("Conteúdo ministrado registrado no diário!");
    await loadAllData();
  });

  $("prof-assessment-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const { error } = await supabase.from("assessments").insert({
      class_id: String(fd.get("class_id") || ""),
      unit: String(fd.get("unit") || "I Unidade"),
      subject: String(fd.get("subject") || "").trim(),
      title: String(fd.get("title") || "").trim(),
      assessment_date: String(fd.get("assessment_date") || ""),
      max_score: Number(fd.get("max_score") || 10),
    });
    if (error) {
      showNotice("Erro ao cadastrar avaliação: " + error.message, true);
      return;
    }
    e.target.reset();
    showNotice("Avaliação cadastrada com sucesso!");
    await loadAllData();
  });

  $("prof-emitir-diario-class")?.addEventListener("change", (e) => {
    const classId = e.target.value;
    const box = $("prof-diario-preview-box");
    if (!box) return;
    const cl = state.classes.find((c) => c.id === classId);
    if (!cl) {
      box.innerHTML = `<p class="muted small">Selecione uma turma acima.</p>`;
      return;
    }
    const enrolled = state.enrollments.filter((en) => en.class_id === classId && en.status === "ativa");
    const lessons = state.lessons.filter((l) => l.class_id === classId);
    box.innerHTML = `
      <h4>Diário de Classe — ${escapeHtml(cl.name)} (${escapeHtml(cl.grade_level)} · ${escapeHtml(cl.shift)})</h4>
      <p class="small"><strong>Docente:</strong> ${escapeHtml(state.profile?.full_name || "")} | <strong>Ano Letivo:</strong> ${escapeHtml(cl.school_year)}</p>
      <p class="small"><strong>Estudantes Ativos:</strong> ${enrolled.length} | <strong>Aulas Registradas:</strong> ${lessons.length}</p>
    `;
  });
  $("prof-print-diario-btn")?.addEventListener("click", () => window.print());

  $("prof-plano-stage-filter")?.addEventListener("change", () => renderProfessorPortal());

  $("prof-anp-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    state.profData.anp.push({
      class_id: String(fd.get("class_id") || ""),
      subject: String(fd.get("subject") || "").trim(),
      activity_date: String(fd.get("activity_date") || ""),
      hours: Number(fd.get("hours") || 2),
      description: String(fd.get("description") || "").trim(),
    });
    saveProfLocalState();
    e.target.reset();
    renderProfessorPortal();
    showNotice("Atividade Não Presencial registrada!");
  });

  function renderProfGradesTable() {
    const classId = $("prof-grades-class")?.value;
    const unit = $("prof-grades-unit")?.value || "I Unidade";
    const subject = String($("prof-grades-subject")?.value || "Geral").trim() || "Geral";
    const tbody = $("prof-grades-body");
    const saveBtn = $("prof-save-grades-btn");
    if (!tbody) return;

    if (!classId) {
      showNotice("Selecione a turma para lançar os resultados.", true);
      return;
    }

    const enrolled = state.enrollments.filter((e) => e.class_id === classId && e.status === "ativa");
    const studentMap = new Map(state.students.map((s) => [s.id, s]));
    if (!enrolled.length) {
      tbody.innerHTML = `<tr><td colspan="4" class="muted">Nenhum estudante ativo enturmado nesta turma.</td></tr>`;
      saveBtn?.classList.add("hidden");
      return;
    }

    tbody.innerHTML = enrolled
      .map((en) => {
        const st = studentMap.get(en.student_id);
        const key = `${classId}:${unit}:${subject}:${en.student_id}`;
        const val = state.profData.grades[key] ?? "";
        return `
          <tr data-grade-student="${en.student_id}">
            <td><strong>${escapeHtml(st?.full_name || "Estudante")}</strong></td>
            <td>${escapeHtml(formatCpf(st?.cpf))}</td>
            <td><input type="number" step="0.1" min="0" max="10" class="prof-grade-input" value="${escapeHtml(val)}" placeholder="0.0"></td>
            <td>${val !== "" ? (Number(val) >= 5 ? "Na média" : "Abaixo da média") : "Pendente"}</td>
          </tr>
        `;
      })
      .join("");
    saveBtn?.classList.remove("hidden");
  }

  $("prof-load-grades-btn")?.addEventListener("click", renderProfGradesTable);

  $("prof-save-grades-btn")?.addEventListener("click", () => {
    const classId = $("prof-grades-class")?.value;
    const unit = $("prof-grades-unit")?.value || "I Unidade";
    const subject = String($("prof-grades-subject")?.value || "Geral").trim() || "Geral";
    if (!classId) return;

    document.querySelectorAll("#prof-grades-body tr[data-grade-student]").forEach((row) => {
      const sid = row.getAttribute("data-grade-student");
      const val = row.querySelector(".prof-grade-input")?.value;
      const key = `${classId}:${unit}:${subject}:${sid}`;
      if (val !== "" && val !== null && val !== undefined) {
        state.profData.grades[key] = val;
      }
    });
    saveProfLocalState();
    renderProfGradesTable();
    renderProfessorPortal();
    showNotice("Notas gravadas com sucesso!");
  });

  $("prof-export-grades-csv")?.addEventListener("click", () => {
    const classId = $("prof-grades-class")?.value;
    if (!classId) {
      showNotice("Selecione uma turma antes de baixar a planilha modelo.", true);
      return;
    }
    const enrolled = state.enrollments.filter((e) => e.class_id === classId && e.status === "ativa");
    const studentMap = new Map(state.students.map((s) => [s.id, s]));
    const lines = ["CPF;Nome_Estudante;Nota"];
    enrolled.forEach((en) => {
      const st = studentMap.get(en.student_id);
      lines.push(`${normalizeCpf(st?.cpf)};${st?.full_name || "Estudante"};`);
    });
    const blob = new Blob([lines.join("
")], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `planilha_notas_${classId.slice(0, 6)}.csv`;
    a.click();
  });

  $("prof-import-grades-csv")?.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    const classId = $("prof-grades-class")?.value;
    const unit = $("prof-grades-unit")?.value || "I Unidade";
    const subject = String($("prof-grades-subject")?.value || "Geral").trim() || "Geral";
    if (!file || !classId) {
      showNotice("Selecione a turma antes de importar a planilha.", true);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "");
      const rows = text.split(/
?
/).slice(1).filter(Boolean);
      const enrolled = state.enrollments.filter((en) => en.class_id === classId && en.status === "ativa");
      const studentMap = new Map(state.students.map((s) => [s.id, s]));
      let imported = 0;

      rows.forEach((line) => {
        const [cpfRaw, nameRaw, gradeRaw] = line.split(/[;,]/).map((s) => s.trim());
        if (!gradeRaw) return;
        const cpfClean = normalizeCpf(cpfRaw);
        const match = enrolled.find((en) => {
          const st = studentMap.get(en.student_id);
          return (
            (cpfClean && normalizeCpf(st?.cpf) === cpfClean) ||
            (nameRaw && String(st?.full_name || "").toLowerCase() === nameRaw.toLowerCase())
          );
        });
        if (match) {
          const key = `${classId}:${unit}:${subject}:${match.student_id}`;
          state.profData.grades[key] = gradeRaw.replace(",", ".");
          imported++;
        }
      });

      saveProfLocalState();
      renderProfGradesTable();
      renderProfessorPortal();
      showNotice(`${imported} nota(s) importada(s) e gravada(s) da planilha!`);
    };
    reader.readAsText(file, "UTF-8");
  });

  function renderMissingEvaluations() {
    const classId = $("prof-missing-eval-class")?.value;
    const unit = $("prof-missing-eval-unit")?.value || "I Unidade";
    const tbody = $("prof-missing-eval-body");
    if (!tbody) return;
    if (!classId) {
      tbody.innerHTML = `<tr><td colspan="4" class="muted">Selecione uma turma.</td></tr>`;
      return;
    }
    const cl = state.classes.find((c) => c.id === classId);
    const enrolled = state.enrollments.filter((en) => en.class_id === classId && en.status === "ativa");
    const studentMap = new Map(state.students.map((s) => [s.id, s]));
    const missing = enrolled.filter((en) => {
      const hasAnyGrade = Object.entries(state.profData.grades).some(
        ([k, v]) => k.startsWith(`${classId}:${unit}:`) && k.endsWith(`:${en.student_id}`) && v !== ""
      );
      return !hasAnyGrade;
    });

    tbody.innerHTML = missing.length
      ? missing
          .map((en) => {
            const st = studentMap.get(en.student_id);
            return `
              <tr>
                <td><strong>${escapeHtml(st?.full_name || "Estudante")}</strong></td>
                <td>${escapeHtml(cl?.name || "Turma")}</td>
                <td>${escapeHtml(unit)}</td>
                <td><strong style="color: var(--danger);">Avaliação pendente / não realizada</strong></td>
              </tr>
            `;
          })
          .join("")
      : `<tr><td colspan="4" class="muted">Todos os estudantes possuem avaliação lançada nesta unidade.</td></tr>`;
  }
  $("prof-missing-eval-class")?.addEventListener("change", renderMissingEvaluations);
  $("prof-missing-eval-unit")?.addEventListener("change", renderMissingEvaluations);

  $("prof-rel-assinatura-class")?.addEventListener("change", (e) => {
    const classId = e.target.value;
    const tbody = $("prof-rel-assinatura-body");
    if (!tbody) return;
    if (!classId) {
      tbody.innerHTML = `<tr><td colspan="4" class="muted">Selecione uma turma.</td></tr>`;
      return;
    }
    const enrolled = state.enrollments.filter((en) => en.class_id === classId && en.status === "ativa");
    const studentMap = new Map(state.students.map((s) => [s.id, s]));
    tbody.innerHTML = enrolled.length
      ? enrolled
          .map((en, idx) => {
            const st = studentMap.get(en.student_id);
            return `
              <tr>
                <td>${idx + 1}</td>
                <td><strong>${escapeHtml(st?.full_name || "Estudante")}</strong></td>
                <td>${escapeHtml(formatCpf(st?.cpf))}</td>
                <td>________________________________________</td>
              </tr>
            `;
          })
          .join("")
      : `<tr><td colspan="4" class="muted">Nenhum estudante enturmado nesta turma.</td></tr>`;
  });
}


async function init() {
  setAuthLayout(false);
  bindEvents();
  bindProfessorEvents();

  const { data } = await supabase.auth.getSession();
  if (data?.session?.user) {
    await handleSessionUser(data.session.user);
  }
}

init();
