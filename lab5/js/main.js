const API_URL = "http://localhost:8000";

class UserFormData {
    constructor(login, email, password, agreement) {
        this.login = login;
        this.email = email;
        this.password = password;
        this.agreement = agreement;
    }

    printFormatted() {
        console.log("данные пользователя");
        console.log(`логин: ${this.login}`);
        console.log(`email: ${this.email}`);
        console.log(`пароль: ${this.password}`);
        console.log(`согласие на обработку: ${this.agreement ? "да" : "нет"}`);
    }
}

// правила проверки: возвращают текст ошибки или пустую строку, если всё хорошо
const validators = {
    login(value) {
        if (value.length < 3) return "логин должен быть не короче 3 символов";
        if (!/^[a-zA-Z0-9_-]+$/.test(value)) return "можно использовать только латиницу, цифры, дефис и подчёркивание";
        return "";
    },
    email(value) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "email должен выглядеть так: name@mail.ru";
        return "";
    },
    password(value) {
        if (value.length < 8) return "пароль должен быть не короче 8 символов";
        if (!/[a-zA-Z]/.test(value) || !/\d/.test(value)) return "в пароле нужны хотя бы одна буква и одна цифра";
        return "";
    }
};

const form = document.getElementById("auth-form");
const textFields = ["login", "email", "password"];
const resultBox = document.getElementById("form-result");

function showHint(fieldName, message) {
    const hint = document.getElementById(fieldName + "-hint");
    const input = document.getElementById(fieldName);
    hint.textContent = message;
    hint.classList.remove("error", "ok");
    input.classList.remove("invalid");
    if (message) {
        hint.classList.add("error");
        input.classList.add("invalid");
    } else {
        hint.classList.add("ok");
        hint.textContent = "заполнено";
    }
}

function clearHint(fieldName) {
    document.getElementById(fieldName + "-hint").textContent = "";
    document.getElementById(fieldName).classList.remove("invalid");
}

// динамическая проверка в процессе ввода
textFields.forEach((fieldName) => {
    const input = document.getElementById(fieldName);
    input.addEventListener("input", () => {
        if (input.value === "") {
            clearHint(fieldName);
            return;
        }
        const value = fieldName === "password" ? input.value : input.value.trim();
        showHint(fieldName, validators[fieldName](value));
    });
});

const agreement = document.getElementById("agreement");
const agreementHint = document.getElementById("agreement-hint");

agreement.addEventListener("change", () => {
    agreementHint.textContent = agreement.checked ? "" : "без согласия мы не сможем вас зарегистрировать";
    agreementHint.className = agreement.checked
        ? "form-hint form-hint-agreement"
        : "form-hint form-hint-agreement error";
});

function checkAgreement() {
    if (agreement.checked) return true;
    agreementHint.textContent = "без согласия мы не сможем вас зарегистрировать";
    agreementHint.className = "form-hint form-hint-agreement error";
    return false;
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    // проверяем все поля перед отправкой
    let firstInvalid = null;
    textFields.forEach((fieldName) => {
        const value = fieldName === "password"
            ? document.getElementById(fieldName).value
            : document.getElementById(fieldName).value.trim();
        const message = validators[fieldName](value);
        showHint(fieldName, message);
        if (message && !firstInvalid) firstInvalid = fieldName;
    });
    if (!checkAgreement()) firstInvalid = firstInvalid || "agreement";

    if (firstInvalid) {
        document.getElementById(firstInvalid).focus();
        resultBox.textContent = "проверьте выделенные поля";
        resultBox.className = "form-result error";
        return;
    }

    const user = new UserFormData(
        document.getElementById("login").value.trim(),
        document.getElementById("email").value.trim(),
        document.getElementById("password").value,
        agreement.checked
    );
    user.printFormatted();

    // отправка данных на сервер через POST-запрос
    resultBox.textContent = "отправляем данные...";
    resultBox.className = "form-result";

    try {
        const response = await fetch(API_URL + "/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                login: user.login,
                email: user.email,
                password: user.password,
                agreement: user.agreement
            })
        });

        if (!response.ok) {
            throw new Error("сервер ответил кодом " + response.status);
        }

        const answer = await response.json();
        resultBox.textContent = "данные отправлены: " + answer.data[0].message;
        resultBox.className = "form-result ok";
        form.reset();
        textFields.forEach(clearHint);
    } catch (error) {
        resultBox.textContent = "не получилось отправить данные: " + error.message;
        resultBox.className = "form-result error";
    }
});
