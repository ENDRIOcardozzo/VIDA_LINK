
// ==========================================
// VIDA LINK GLOBAL - DASHBOARD
// ==========================================

const sidebar = document.getElementById('sidebar');
const sidebarToggle = document.getElementById('sidebarToggle');
const mobileOverlay = document.getElementById('mobileOverlay');
const logoutButton = document.getElementById('logoutButton');

// ==========================================
// TIPOS DE PERFIL
// ==========================================

const roles = {
    patient: {
        name: 'Paciente',
        title: 'Olá, paciente!',
        description: 'Acompanhe suas informações e conheça as áreas de atendimento da plataforma.',
        icon: 'bi-person-heart',
        stats: ['00', 'Aguardando', 'Não vinculada'],
        panelTitle: 'Minha solicitação',
        emptyTitle: 'Nenhuma solicitação cadastrada',
        emptyText: 'As solicitações institucionais aparecerão aqui quando o sistema estiver conectado aos centros autorizados.'
    },

    donor: {
        name: 'Doador',
        title: 'Olá, doador!',
        description: 'Acompanhe seu perfil e conheça as possibilidades de encaminhamento para avaliação especializada.',
        icon: 'bi-heart-pulse',
        stats: ['00', 'Aguardando', 'Não vinculada'],
        panelTitle: 'Meu interesse em doação',
        emptyTitle: 'Nenhum processo iniciado',
        emptyText: 'O interesse em doação não representa confirmação de elegibilidade. A avaliação deverá ser realizada por profissionais autorizados.'
    },

    hospital: {
        name: 'Hospital / Instituição',
        title: 'Bem-vindo à rede institucional!',
        description: 'Gerencie as informações institucionais e acompanhe as futuras conexões da rede internacional.',
        icon: 'bi-hospital',
        stats: ['00', 'Aguardando', 'Cadastrada'],
        panelTitle: 'Painel institucional',
        emptyTitle: 'Instituição cadastrada na demonstração',
        emptyText: 'A verificação institucional e a integração com outros centros dependerão de um sistema seguro e de validação oficial.'
    }
};

// ==========================================
// ESTADOS BRASILEIROS
// ==========================================

const states = {
    AC: 'Acre',
    AL: 'Alagoas',
    AP: 'Amapá',
    AM: 'Amazonas',
    BA: 'Bahia',
    CE: 'Ceará',
    DF: 'Distrito Federal',
    ES: 'Espírito Santo',
    GO: 'Goiás',
    MA: 'Maranhão',
    MT: 'Mato Grosso',
    MS: 'Mato Grosso do Sul',
    MG: 'Minas Gerais',
    PA: 'Pará',
    PB: 'Paraíba',
    PR: 'Paraná',
    PE: 'Pernambuco',
    PI: 'Piauí',
    RJ: 'Rio de Janeiro',
    RN: 'Rio Grande do Norte',
    RS: 'Rio Grande do Sul',
    RO: 'Rondônia',
    RR: 'Roraima',
    SC: 'Santa Catarina',
    SP: 'São Paulo',
    SE: 'Sergipe',
    TO: 'Tocantins'
};

// ==========================================
// RECUPERAÇÃO DO USUÁRIO
// ==========================================

let user = null;

try {
    user = JSON.parse(
        sessionStorage.getItem('vidalinkDemoUser') || 'null'
    );
} catch (error) {
    console.error('Erro ao recuperar usuário:', error);
}

if (!user || !roles[user.profileType]) {

    window.location.replace('login.html');

} else {

    const role = roles[user.profileType];

    // ==========================================
    // FUNÇÕES AUXILIARES
    // ==========================================

    function getInitials(name) {
        return (name || 'Usuário')
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(part => part.charAt(0).toUpperCase())
            .join('');
    }

    function setText(id, value, fallback = 'Não informado') {
        const element = document.getElementById(id);

        if (element) {
            element.textContent = value || fallback;
        }
    }

    function getStateName() {
        const state = (user.state || '').trim();

        if (!state) return '';

        return states[state.toUpperCase()] || state;
    }

    function getCityState() {
        return [
            user.city,
            getStateName()
        ]
            .filter(value => value && String(value).trim())
            .join(', ') || 'Não informado';
    }

    function getLocation() {
        return [
            user.city,
            getStateName(),
            user.country
        ]
            .filter(value => value && String(value).trim())
            .join(', ') || 'Não informado';
    }

    // ==========================================
    // BANCO DEMONSTRATIVO DE DOADORES
    // ==========================================

    function getDemoDonors() {
        try {
            const donors = JSON.parse(
                localStorage.getItem('vidalinkDemoDonors') || '[]'
            );

            return Array.isArray(donors) ? donors : [];

        } catch (error) {
            console.error('Erro ao carregar doadores:', error);
            return [];
        }
    }

    function getDonationLabel(type) {
        const normalized = (type || '').toLowerCase();

        if (normalized.includes('medula')) {
            return 'Interesse demonstrativo: Medula óssea';
        }

        if (normalized.includes('rim')) {
            return 'Interesse demonstrativo: Rim — doação em vida';
        }

        return 'Modalidade não informada';
    }

    function getDonationCategory(type) {
        const normalized = (type || '').toLowerCase();

        if (normalized.includes('medula')) {
            return 'medula';
        }

        if (normalized.includes('rim')) {
            return 'rim';
        }

        return '';
    }

    // ==========================================
    // FILTRO DE PAÍSES
    // ==========================================

    function updateCountryFilter(donors) {

        const countryFilter = document.getElementById(
            'donorCountryFilter'
        );

        if (!countryFilter) return;

        const previousValue = countryFilter.value;

        const countries = [
            ...new Set(
                donors
                    .filter(donor => donor && donor.consent === true)
                    .map(donor => (donor.country || '').trim())
                    .filter(Boolean)
            )
        ].sort((a, b) => a.localeCompare(b));

        countryFilter.replaceChildren();

        const allOption = document.createElement('option');
        allOption.value = '';
        allOption.textContent = 'Todos os países';

        countryFilter.appendChild(allOption);

        countries.forEach(country => {

            const option = document.createElement('option');
            option.value = country;
            option.textContent = country;

            countryFilter.appendChild(option);

        });

        if (countries.includes(previousValue)) {
            countryFilter.value = previousValue;
        }
    }

    // ==========================================
    // EXIBIÇÃO DOS DOADORES
    // ==========================================

    function renderDonorDirectory() {

        const container = document.getElementById(
            'donorDirectoryList'
        );

        if (!container) return;

        if (user.profileType !== 'patient') {

            const emptyState = document.createElement('div');
            emptyState.className = 'empty-state';

            const title = document.createElement('h4');
            title.textContent = 'Área destinada aos pacientes';

            const description = document.createElement('p');
            description.textContent =
                'Esta área demonstrativa está disponível no perfil de paciente.';

            emptyState.append(title, description);
            container.replaceChildren(emptyState);

            return;
        }

        const typeFilter = document.getElementById(
            'donorTypeFilter'
        );

        const countryFilter = document.getElementById(
            'donorCountryFilter'
        );

        const donors = getDemoDonors();

        updateCountryFilter(donors);

        const selectedType = typeFilter?.value || '';
        const selectedCountry = countryFilter?.value || '';

        const filteredDonors = donors.filter(donor => {

            if (!donor || donor.consent !== true) {
                return false;
            }

            const matchesType = !selectedType ||
                getDonationCategory(donor.donationType) === selectedType;

            const matchesCountry = !selectedCountry ||
                (donor.country || '') === selectedCountry;

            return matchesType && matchesCountry;
        });

        container.replaceChildren();

        if (filteredDonors.length === 0) {

            const emptyState = document.createElement('div');
            emptyState.className = 'empty-state';

            const iconContainer = document.createElement('div');
            iconContainer.className = 'empty-icon';

            const icon = document.createElement('i');
            icon.className = 'bi bi-search';

            const title = document.createElement('h4');
            title.textContent = 'Nenhum perfil encontrado';

            const description = document.createElement('p');
            description.textContent =
                'Ainda não existem perfis demonstrativos autorizados que correspondam aos filtros selecionados.';

            iconContainer.appendChild(icon);

            emptyState.append(
                iconContainer,
                title,
                description
            );

            container.appendChild(emptyState);

            return;
        }

        filteredDonors.forEach(donor => {

            const card = document.createElement('article');
            card.className = 'donor-card';

            const avatar = document.createElement('div');
            avatar.className = 'donor-avatar';
            avatar.textContent = getInitials(donor.name);

            const info = document.createElement('div');
            info.className = 'donor-info';

            const name = document.createElement('h4');
            name.textContent = donor.name || 'Doador demonstrativo';

            const type = document.createElement('p');
            type.textContent = getDonationLabel(donor.donationType);

            const location = document.createElement('p');

            const stateName = states[
                (donor.state || '').toUpperCase()
            ] || donor.state || '';

            location.textContent = [
                donor.city,
                stateName,
                donor.country
            ]
                .filter(Boolean)
                .join(', ') || 'Localização não informada';

            const status = document.createElement('small');
            status.className = 'donor-consent';

            const statusIcon = document.createElement('i');
            statusIcon.className = 'bi bi-check-circle';

            status.append(
                statusIcon,
                document.createTextNode(
                    ' Perfil demonstrativo autorizado'
                )
            );

            info.append(
                name,
                type,
                location,
                status
            );

            card.append(
                avatar,
                info
            );

            container.appendChild(card);
        });
    }

    // ==========================================
    // EVENTOS DOS FILTROS
    // ==========================================

    document.getElementById('donorTypeFilter')
        ?.addEventListener('change', renderDonorDirectory);

    document.getElementById('donorCountryFilter')
        ?.addEventListener('change', renderDonorDirectory);

    // ==========================================
    // PREENCHIMENTO DO PAINEL
    // ==========================================

    function updateDashboard() {

        const name = user.name || 'Usuário';
        const initials = getInitials(name);

        setText('sidebarAvatar', initials);
        setText('topbarAvatar', initials);
        setText('profileAvatar', initials);

        setText('sidebarName', name);
        setText('sidebarRole', role.name);

        setText('topbarName', name);
        setText('topbarRole', role.name);

        setText('welcomeTitle', role.title);
        setText('welcomeDescription', role.description);

        setText('statOne', role.stats[0]);
        setText('statTwo', role.stats[1]);

        setText(
            'statThree',
            user.profileType === 'hospital'
                ? user.institution
                : role.stats[2]
        );

        setText('statFour', user.country);

        setText('mainPanelTitle', role.panelTitle);

        const panel = document.getElementById('mainPanelContent');

        if (panel) {

            const emptyState = document.createElement('div');
            emptyState.className = 'empty-state';

            const iconContainer = document.createElement('div');
            iconContainer.className = 'empty-icon';

            const icon = document.createElement('i');
            icon.className = `bi ${role.icon}`;

            const title = document.createElement('h4');
            title.textContent = role.emptyTitle;

            const description = document.createElement('p');
            description.textContent = role.emptyText;

            iconContainer.appendChild(icon);

            emptyState.append(
                iconContainer,
                title,
                description
            );

            panel.replaceChildren(emptyState);
        }

        // RESUMO
        setText('summaryName', name);
        setText('detailRole', role.name);
        setText('summaryLocation', getLocation());
        setText('summaryEmail', user.email);

        // PERFIL
        setText('profileName', name);
        setText('profileType', role.name);

        setText('profileDetailName', name);
        setText('profileDetailEmail', user.email);
        setText('profileDetailCountry', user.country);
        setText('profileDetailCity', getCityState());
        setText('profileDetailState', getStateName());
        setText('profileDetailPhone', user.phone);

        setText(
            'profileDetailInstitution',
            user.profileType === 'hospital'
                ? user.institution
                : ''
        );
    }

    updateDashboard();
    renderDonorDirectory();

    // ==========================================
    // NAVEGAÇÃO ENTRE SEÇÕES
    // ==========================================

    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.dashboard-section');

    const pageTitles = {
        overview: 'Visão geral',
        profile: 'Meu perfil',
        requests: 'Solicitações',
        institutions: 'Instituições',
        notifications: 'Notificações',
        international: 'Rede internacional',
        security: 'Segurança'
    };

    function openSection(sectionId) {

        const section = document.getElementById(sectionId);

        if (
            !section ||
            !section.classList.contains('dashboard-section')
        ) {
            return;
        }

        sections.forEach(item => {
            item.classList.remove('active');
        });

        section.classList.add('active');

        navItems.forEach(item => {

            const isActive = item.dataset.section === sectionId;

            item.classList.toggle('active', isActive);

        });

        setText(
            'pageTitle',
            pageTitles[sectionId] || 'Painel'
        );

        if (sectionId === 'requests') {
            renderDonorDirectory();
        }

        document.querySelector('.dashboard-main')?.scrollTo({
            top: 0,
            behavior: 'smooth'
        });

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });

        closeSidebar();
    }

    navItems.forEach(item => {

        item.addEventListener('click', () => {
            openSection(item.dataset.section);
        });

    });

    // ==========================================
    // ACESSO RÁPIDO
    // ==========================================

    document.querySelectorAll('[data-open]').forEach(button => {

        button.addEventListener('click', () => {
            openSection(button.dataset.open);
        });

    });

    // ==========================================
    // MENU MOBILE
    // ==========================================

    function openSidebar() {

        sidebar?.classList.add('open');
        mobileOverlay?.classList.add('active');

        sidebarToggle?.setAttribute('aria-expanded', 'true');
    }

    function closeSidebar() {

        sidebar?.classList.remove('open');
        mobileOverlay?.classList.remove('active');

        sidebarToggle?.setAttribute('aria-expanded', 'false');
    }

    sidebarToggle?.addEventListener('click', () => {

        const isOpen = sidebar?.classList.contains('open');

        if (isOpen) {
            closeSidebar();
        } else {
            openSidebar();
        }

    });

    mobileOverlay?.addEventListener('click', closeSidebar);

    document.addEventListener('keydown', event => {

        if (event.key === 'Escape') {
            closeSidebar();
        }

    });

    // ==========================================
    // ENCERRAR SESSÃO
    // ==========================================

    logoutButton?.addEventListener('click', () => {

        const confirmLogout = window.confirm(
            'Deseja realmente sair da plataforma?'
        );

        if (!confirmLogout) return;

        sessionStorage.removeItem('vidalinkDemoUser');
        sessionStorage.removeItem('vidalinkPendingAccount');

        window.location.href = 'login.html';

    });

    // ==========================================
    // INICIALIZAÇÃO
    // ==========================================

    openSection('overview');

}
