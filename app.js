// Enrolment number 25035 - started 27 November 2026
const P = 7;   // password min length
const M = 25;  // name max characters
const T = 45;  // pass mark

// ---------- Page 1: registration ----------
const form = document.getElementById("regForm");

if (form) {
  const fields = {
    fullName: document.getElementById("fullName"),
    email: document.getElementById("email"),
    phone: document.getElementById("phone"),
    password: document.getElementById("password"),
    confirmPassword: document.getElementById("confirmPassword"),
    city: document.getElementById("city")
  };
  const errorList = document.getElementById("errors");
  const counter = document.getElementById("nameCounter");
  const cityChoice = document.getElementById("cityChoice");

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phonePattern = /^\d{9}$/;

  function checkField(key) {
    const value = fields[key].value.trim();
    if (key === "fullName") {
      if (value === "") return "Full name is required.";
      if (value.length > M) return "Full name must be at most " + M + " characters.";
    } else if (key === "email") {
      if (value === "") return "Email is required.";
      if (!emailPattern.test(value)) return "Email format is not valid.";
    } else if (key === "phone") {
      if (value === "") return "Phone is required.";
      if (!phonePattern.test(value)) return "Phone must be exactly 9 digits.";
    } else if (key === "password") {
      if (fields.password.value === "") return "Password is required.";
      if (fields.password.value.length < P) return "Password must be at least " + P + " characters.";
    } else if (key === "confirmPassword") {
      if (fields.confirmPassword.value === "") return "Please confirm the password.";
      if (fields.confirmPassword.value !== fields.password.value) return "Passwords do not match.";
    } else if (key === "city") {
      if (value === "") return "Please choose a city.";
    }
    return "";
  }

  function validate() {
    const errors = [];
    for (const key of Object.keys(fields)) {
      const msg = checkField(key);
      if (msg !== "") errors.push(msg);
    }
    return errors;
  }

  function showErrors(errors) {
    errorList.textContent = "";
    for (const msg of errors) {
      const li = document.createElement("li");
      li.textContent = msg;
      errorList.appendChild(li);
    }
  }

  for (const key of Object.keys(fields)) {
    fields[key].addEventListener("blur", function () {
      if (checkField(key) !== "") {
        fields[key].classList.add("invalid");
      } else {
        fields[key].classList.remove("invalid");
      }
    });
  }

  fields.fullName.addEventListener("keyup", function () {
    const left = M - fields.fullName.value.length;
    counter.textContent = left + " characters left out of " + M;
  });

  fields.city.addEventListener("change", function () {
    cityChoice.textContent = fields.city.value === "" ? "" : "You chose " + fields.city.value;
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const errors = validate();
    showErrors(errors);
    if (errors.length > 0) return;

    const name = fields.fullName.value.trim();
    if (confirm("Register " + name + "?")) {
      location.href = "board.html?name=" + encodeURIComponent(name);
    }
  });
}

// ---------- Page 2: marks board ----------
const boardBody = document.getElementById("boardBody");

if (boardBody) {
  const welcome = document.getElementById("welcome");
  const loadTime = document.getElementById("loadTime");
  const message = document.getElementById("message");
  const sortSelect = document.getElementById("sortSelect");
  const backBtn = document.getElementById("backBtn");
  let students = [];

  const name = new URLSearchParams(location.search).get("name");
  welcome.textContent = "Welcome, " + (name === null ? "guest" : name);
  loadTime.textContent = "Page loaded at " + new Date().toLocaleTimeString();

  function grade(marks) {
    if (marks < T) return "Fail";
    if (marks < 75) return "Pass";
    return "Distinction";
  }

  function render(list) {
    boardBody.textContent = "";
    for (const s of list) {
      const tr = document.createElement("tr");
      const values = [s.name, s.marks, s.city, grade(s.marks)];
      for (const v of values) {
        const td = document.createElement("td");
        td.textContent = v;
        tr.appendChild(td);
      }
      boardBody.appendChild(tr);
    }
  }

  async function loadStudents() {
    try {
      const res = await fetch("students.json");
      if (!res.ok) {
        throw new Error("HTTP " + res.status);
      }
      students = await res.json();
      render(students);
    } catch (err) {
      message.textContent = "Could not load students: " + err.message;
    }
  }

  sortSelect.addEventListener("change", function () {
    const copy = [...students];
    if (sortSelect.value === "name") {
      copy.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      copy.sort((a, b) => b.marks - a.marks);
    }
    render(copy);
  });

  backBtn.addEventListener("click", function () {
    history.back();
  });

  loadStudents();
}

console.log("25035");
