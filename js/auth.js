// Authentication logic
window.getUsers = function() {
    return JSON.parse(localStorage.getItem("annisa_users") || "[]");
};

window.saveUsers = function(users) {
    localStorage.setItem("annisa_users", JSON.stringify(users));
};

window.getCurrentUser = function() {
    return JSON.parse(sessionStorage.getItem("annisa_current_user") || "null");
};

window.setCurrentUser = function(user) {
    if (user) {
        sessionStorage.setItem("annisa_current_user", JSON.stringify(user));
    } else {
        sessionStorage.removeItem("annisa_current_user");
    }
};

window.register = function(email, password, fullname) {
    if (password.length < 6) {
        showToast("Password minimal 6 karakter", "error");
        return false;
    }
    
    let users = getUsers();
    if (users.find(u => u.email === email)) {
        showToast("Email sudah terdaftar", "error");
        return false;
    }
    
    const newUser = {
        id: "user_" + Date.now(),
        email: email,
        password: password,
        fullname: fullname,
        role: "customer"
    };
    
    users.push(newUser);
    saveUsers(users);
    showToast("Registrasi berhasil! Silakan login", "success");
    return true;
};

window.login = function(email, password) {
    const users = getUsers();
    const user = users.find(u => u.email === email && u.password === password);
    
    if (!user) {
        showToast("Email atau password salah", "error");
        return false;
    }
    
    setCurrentUser(user);
    showToast("Selamat datang, " + user.fullname, "success");
    return true;
};

window.logout = function() {
    setCurrentUser(null);
    if (window.renderApp) window.renderApp();
    showToast("Anda telah logout", "success");
};