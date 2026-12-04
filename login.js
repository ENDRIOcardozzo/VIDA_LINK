
const loginTab = document.getElementById('loginTab');
const registerTab = document.getElementById('registerTab');

const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');

const formTitle = document.getElementById('formTitle');
const formDescription = document.getElementById('formDescription');

const accountType = document.getElementById('accountType');
const institutionGroup = document.getElementById('institutionGroup');
const institutionName = document.getElementById('institutionName');

const nameLabel = document.getElementById('nameLabel');
const fullName = document.getElementById('fullName');

function showLogin() {
    loginTab.classList.add('active');
    registerTab.classList.remove('active');

    loginForm.hidden = false;
    registerForm.hidden = true;

    formTitle.textContent = 'Bem-vindo de volta!';
    formDescription.textContent = 'Entre na sua conta para continuar.';
}

function showRegister() {
    registerTab.classList.add('active');
    loginTab.classList.remove('active');

    registerForm.hidden = false;
    loginForm.hidden = true;

    formTitle.textContent = 'Crie sua conta!';
    formDescription.textContent = 'Faça parte da rede internacional VIDA LINK.';
}

loginTab.addEventListener('click', showLogin);
registerTab.addEventListener('click', showRegister);

accountType.addEventListener('change', () => {
    const type = accountType.value;
    const isHospital = type === 'hospital';

    institutionGroup.hidden = !isHospital;
    institutionName.required = isHospital;

    if (isHospital) {
        nameLabel.textContent = 'Nome do responsável';
        fullName.placeholder = 'Nome do responsável pela instituição';
    } else {
        nameLabel.textContent = 'Nome completo';
        fullName.placeholder = 'Digite seu nome completo';
    }
});

document.querySelectorAll('.password-toggle').forEach(button => {
    button.addEventListener('click', () => {
        const input = document.getElementById(button.dataset.target);

        if (!input) return;

        const icon = button.querySelector('i');

        if (input.type === 'password') {
            input.type = 'text';
            icon.classList.replace('bi-eye', 'bi-eye-slash');
            button.setAttribute('aria-label', 'Ocultar senha');
        } else {
            input.type = 'password';
            icon.classList.replace('bi-eye-slash', 'bi-eye');
            button.setAttribute('aria-label', 'Mostrar senha');
        }
    });
});

registerForm.addEventListener('submit', event => {
    event.preventDefault();

    if (!registerForm.reportValidity()) return;

    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    if (password.length < 8) {
        alert('A senha precisa ter pelo menos 8 caracteres.');
        return;
    }

    if (password !== confirmPassword) {
        alert('As senhas não são iguais. Verifique novamente.');
        return;
    }

    const account = {
        profileType: accountType.value,
        name: fullName.value.trim(),
        email: document.getElementById('registerEmail').value.trim().toLowerCase(),
        country: document.getElementById('country').value,
        city: document.getElementById('city').value.trim(),
        institution: accountType.value === 'hospital'
            ? institutionName.value.trim()
            : ''
    };

    if (!account.name || !account.email || !account.city) {
        alert('Preencha todos os campos obrigatórios.');
        return;
    }

    if (account.profileType === 'hospital' && !account.institution) {
        alert('Informe o nome da instituição.');
        return;
    }

    try {
        sessionStorage.setItem(
            'vidalinkPendingAccount',
            JSON.stringify(account)
        );

        window.location.href = 'cadastro.html';

    } catch (error) {
        alert('Não foi possível continuar. Tente novamente.');
        console.error(error);
    }
});

loginForm.addEventListener('submit', event => {
    event.preventDefault();

    if (!loginForm.reportValidity()) return;

    const email = document.getElementById('loginEmail').value
        .trim()
        .toLowerCase();

    const password = document.getElementById('loginPassword').value;

    let savedUser;

    try {
        savedUser = sessionStorage.getItem('vidalinkDemoUser');
    } catch (error) {
        alert('Não foi possível acessar os dados desta sessão.');
        return;
    }

    if (!savedUser) {
        alert('Nenhuma conta demonstrativa foi encontrada. Crie sua conta primeiro.');
        return;
    }

    try {
        const user = JSON.parse(savedUser);

        if (!user || user.email !== email || !password) {
            alert('Não foi possível validar os dados de acesso.');
            return;
        }

        window.location.href = 'dashboard.html';

    } catch (error) {
        alert('Os dados da conta estão inválidos. Crie sua conta novamente.');
        console.error(error);
    }
});

document.getElementById('forgotPassword').addEventListener('click', () => {
    alert('A recuperação de senha estará disponível após a integração com o servidor.');
});

showLogin();
