
const profileInputs = document.querySelectorAll(
    'input[name="profileType"]'
);

const patientFields = document.getElementById('patientFields');
const donorFields = document.getElementById('donorFields');
const hospitalFields = document.getElementById('hospitalFields');

const nameLabel = document.getElementById('nameLabel');
const nameInput = document.getElementById('name');

const profileForm = document.getElementById('profileForm');
const message = document.getElementById('formMessage');

const countryInput = document.getElementById('country');
const stateInput = document.getElementById('state');

const profileSections = {
    patient: patientFields,
    donor: donorFields,
    hospital: hospitalFields
};

// ==========================================
// LOCALIZAÇÃO
// ==========================================

function isBrazil() {
    if (!countryInput) return false;

    const country = countryInput.value.trim().toLowerCase();

    return ['brasil', 'brazil', 'br'].includes(country);
}

function updateStateRequirement() {
    if (!stateInput) return;

    stateInput.required = isBrazil();

    const stateLabel = document.querySelector(
        'label[for="state"]'
    );

    if (stateLabel) {
        stateLabel.textContent = isBrazil()
            ? 'Estado (UF)'
            : 'Estado / Província (opcional)';
    }
}

// ==========================================
// CONTROLE DOS PERFIS
// ==========================================

function updateProfile() {
    const selected = document.querySelector(
        'input[name="profileType"]:checked'
    );

    Object.entries(profileSections).forEach(([profile, section]) => {
        if (!section) return;

        const isActive = selected && selected.value === profile;

        section.hidden = !isActive;
        section.classList.toggle('hidden', !isActive);

        section.querySelectorAll('input, select, textarea').forEach(field => {
            field.disabled = !isActive;
        });
    });

    if (!selected) return;

    if (nameLabel) {
        nameLabel.textContent = selected.value === 'hospital'
            ? 'Nome do responsável'
            : 'Nome completo';
    }

    if (nameInput) {
        nameInput.placeholder = selected.value === 'hospital'
            ? 'Nome do responsável institucional'
            : 'Digite seu nome';
    }
}

profileInputs.forEach(input => {
    input.addEventListener('change', updateProfile);
});

if (countryInput) {
    countryInput.addEventListener(
        'change',
        updateStateRequirement
    );
}

// ==========================================
// RECUPERAR CONTA INICIAL
// ==========================================

function loadPendingAccount() {
    const pending = sessionStorage.getItem(
        'vidalinkPendingAccount'
    );

    if (!pending) return;

    try {
        const account = JSON.parse(pending);

        const profile = Array.from(profileInputs).find(input => {
            return input.value === account.profileType;
        });

        if (profile) {
            profile.checked = true;
        }

        updateProfile();

        if (nameInput) {
            nameInput.value = account.name || '';
        }

        const emailInput = document.getElementById('email');
        const cityInput = document.getElementById('city');
        const institutionInput = document.getElementById('institution');

        if (emailInput) {
            emailInput.value = account.email || '';
        }

        if (countryInput) {
            countryInput.value = account.country || '';
        }

        if (cityInput) {
            cityInput.value = account.city || '';
        }

        if (stateInput) {
            stateInput.value = account.state || '';
        }

        if (institutionInput && account.profileType === 'hospital') {
            institutionInput.value = account.institution || '';
        }

        updateStateRequirement();

        sessionStorage.removeItem('vidalinkPendingAccount');

    } catch (error) {
        console.error('Erro ao recuperar cadastro:', error);

        if (message) {
            message.textContent =
                'Não foi possível recuperar os dados iniciais do cadastro.';
        }
    }
}

// ==========================================
// FUNÇÕES DO BANCO DEMONSTRATIVO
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

function saveDemoDonor(user, donationType) {
    const consent = document.getElementById('donorConsent');

    // Sem autorização, não publica o perfil
    if (!consent || !consent.checked) {
        return;
    }

    const donors = getDemoDonors();

    const email = user.email.toLowerCase();

    const existingIndex = donors.findIndex(donor => {
        return donor.email === email;
    });

    const donor = {
        id: existingIndex >= 0
            ? donors[existingIndex].id
            : (
                crypto.randomUUID
                    ? crypto.randomUUID()
                    : `${Date.now()}-${Math.random().toString(16).slice(2)}`
            ),

        name: user.name,
        email: email,
        country: user.country,
        state: user.state,
        city: user.city,
        donationType: donationType,
        consent: true,
        updatedAt: new Date().toISOString()
    };

    if (existingIndex >= 0) {
        donors[existingIndex] = donor;
    } else {
        donors.push(donor);
    }

    localStorage.setItem(
        'vidalinkDemoDonors',
        JSON.stringify(donors)
    );
}

// ==========================================
// CONCLUSÃO DO CADASTRO
// ==========================================

if (profileForm) {

    profileForm.addEventListener('submit', function(event) {

        event.preventDefault();

        if (message) {
            message.textContent = '';
        }

        const selected = document.querySelector(
            'input[name="profileType"]:checked'
        );

        if (!selected) {
            if (message) {
                message.textContent =
                    'Selecione um tipo de perfil.';
            }
            return;
        }

        updateProfile();
        updateStateRequirement();

        const requiredByProfile = {
            patient: ['transplantType'],
            donor: ['donationType'],
            hospital: [
                'institution',
                'address',
                'responsible'
            ]
        };

        const requiredFields = requiredByProfile[selected.value] || [];

        const missing = requiredFields.some(id => {
            const field = document.getElementById(id);

            return !field || !field.value.trim();
        });

        if (missing) {
            if (message) {
                message.textContent =
                    'Preencha os campos obrigatórios do seu perfil.';
            }
            return;
        }

        if (!profileForm.checkValidity()) {
            profileForm.reportValidity();
            return;
        }

        const getValue = id => {
            const field = document.getElementById(id);

            return field ? field.value.trim() : '';
        };

        // Dados básicos da conta demonstrativa
        const user = {
            name: getValue('name'),
            email: getValue('email').toLowerCase(),
            phone: getValue('phone'),
            country: getValue('country'),
            state: getValue('state'),
            city: getValue('city'),
            profileType: selected.value,
            institution: selected.value === 'hospital'
                ? getValue('institution')
                : ''
        };

        try {

            // Salva a conta para o painel
            sessionStorage.setItem(
                'vidalinkDemoUser',
                JSON.stringify(user)
            );

            // Salva o doador somente com autorização
            if (selected.value === 'donor') {

                saveDemoDonor(
                    user,
                    getValue('donationType')
                );

            }

            if (message) {
                message.textContent =
                    'Cadastro concluído! Preparando seu painel...';
            }

            const submitButton = profileForm.querySelector(
                'button[type="submit"]'
            );

            if (submitButton) {
                submitButton.disabled = true;
                submitButton.innerHTML =
                    'Aguarde... <i class="bi bi-arrow-repeat"></i>';
            }

            window.setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 800);

        } catch (error) {

            console.error('Erro ao salvar cadastro:', error);

            if (message) {
                message.textContent =
                    'Não foi possível concluir o cadastro neste navegador.';
            }
        }
    });
}

// ==========================================
// INICIALIZAÇÃO
// ==========================================

updateProfile();
updateStateRequirement();
loadPendingAccount();
