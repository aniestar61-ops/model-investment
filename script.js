// SUPABASE CONNECTION
const SUPABASE_URL = "https://nlublaeazisnyuvhevpy.supabase.co";

const SUPABASE_KEY = "sb_publishable_i6FyowFoTWMUNHaZACfMEw__iGseQE-";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

console.log("Supabase connection initialized!");

document.getElementById("register")?.querySelector("form")?.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = this.querySelector('input[type="text"]').value;
    const email = this.querySelector('input[type="email"]').value;

    alert("Welcome to MODEL INVESTMENT, " + name + "! Your registration form has been submitted.");

    console.log("Customer Name:", name);
    console.log("Customer Email:", email);

    this.reset();
});
document.getElementById("login")?.querySelector("form")?.addEventListener("submit", function(event) {

        event.preventDefault();

    alert("Welcome back to MODEL INVESTMENT! Login feature is ready for setup.");

    this.reset();
});


 
// MODEL INVESTMENT GIFT CARD TRADING

const giftTradeForm = document.getElementById("giftTradeForm");

if (giftTradeForm) {
    giftTradeForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const customerName = document.getElementById("customerName").value.trim();
        const customerEmail = document.getElementById("customerEmail").value.trim();
        const giftType = document.getElementById("giftType").value;
        const giftValue = Number(document.getElementById("giftValue").value);

        if (!customerName || !customerEmail || !giftType ||
            !Number.isFinite(giftValue) || giftValue <= 0) {
            alert("Please enter valid trade details.");
            return;
        }

        const submitButton = giftTradeForm.querySelector('button[type="submit"]');
        submitButton.disabled = true;
        submitButton.textContent = "Submitting...";

        try {
            const { error } = await supabaseClient
                .from("gift_trade_requests")
                .insert([{
                    customer_name: customerName,
                    customer_email: customerEmail,
                    gift_type: giftType,
                    gift_value: giftValue
                }]);

                

            if (error) throw error;

            const message =
                "Hello MODEL INVESTMENT! I submitted a gift card trade request.\n\n" +
                "Name: " + customerName + "\n" +
                "Email: " + customerEmail + "\n" +
                "Gift Card: " + giftType + "\n" +
                "Value: $" + giftValue;

            alert("Your request has been saved successfully!");

            giftTradeForm.reset();

            window.location.href =
                "https://wa.me/2347071160869?text=" +
                encodeURIComponent(message);

        } catch (error) {
            console.error("Trade submission error:", error);
            alert("Your request could not be saved. Please try again.");
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = "Submit Trade Request";
        }
    });
}

// MODEL INVESTMENT ADMIN GIFT CARD DASHBOARD

const giftTradeRequests = document.getElementById("giftTradeRequests");

async function loadGiftTradeRequests() {

    if (!giftTradeRequests) return;

    giftTradeRequests.innerHTML = "<p>Loading requests...</p>";

    const { data, error } = await supabaseClient
        .from("gift_trade_requests")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Dashboard error:", error);
        giftTradeRequests.innerHTML =
            "<p>Unable to load requests. Please check admin access.</p>";
        return;
    }

    giftTradeRequests.innerHTML = "";

    document.getElementById("totalTrades").textContent = data.length;

    document.getElementById("pendingTrades").textContent =
        data.filter(request => request.status === "Pending").length;

    data.forEach(request => {
        const card = document.createElement("div");
        card.className = "property-management-card";

        card.innerHTML = `
            <h3>${request.customer_name}</h3>
            <p>Email: ${request.customer_email}</p>
            <p>Gift Card: ${request.gift_type}</p>
            <p>Value: $${request.gift_value}</p>
            <p>Status: ${request.status}</p>
        `;

        giftTradeRequests.appendChild(card);
    });
}

// MODEL INVESTMENT ADMIN LOGIN

const adminLoginForm = document.getElementById("adminLoginForm");

if (adminLoginForm) {
    adminLoginForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const email = document.getElementById("adminEmail").value.trim();
        const password = document.getElementById("adminPassword").value;
        const message = document.getElementById("adminLoginMessage");

        message.textContent = "Signing in...";

        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email: email,
            password: password
        });

        if (error) {
            message.textContent = "Login failed. Check your email and password.";
            return;
        }

        const { data: admin, error: adminError } = await supabaseClient
            .from("admin_users")
            .select("user_id")
            .eq("user_id", data.user.id)
            .maybeSingle();

        if (adminError || !admin) {
            await supabaseClient.auth.signOut();
            message.textContent = "This account is not an administrator.";
            return;
        }

        document.getElementById("admin-login").style.display = "none";

        if (giftTradeRequests) {
            await loadGiftTradeRequests();
        }

        message.textContent = "Admin login successful!";
    });
}
// MODEL INVESTMENT ADMIN PASSWORD RESET

const forgotPasswordButton = document.getElementById("forgotPassword");

if (forgotPasswordButton) {
    forgotPasswordButton.addEventListener("click", async function() {

        const email = document.getElementById("adminEmail").value.trim();
        const message = document.getElementById("adminLoginMessage");

        if (!email) {
            message.textContent = "Please enter your admin email first.";
            return;
        }

        message.textContent = "Sending password reset link...";

        const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
    redirectTo: "https://aniestar61-ops.github.io/model-investment/admin.html"
});

        if (error) {
            message.textContent = "Error: " + error.message;
        } else {
            message.textContent = "Password reset link sent. Check your email.";
        }
    });
}

// MODEL INVESTMENT ADMIN PASSWORD UPDATE

supabaseClient.auth.onAuthStateChange(async function(event, session) {
    if (event === "PASSWORD_RECOVERY") {
        document.getElementById("passwordResetSection").style.display = "block";
    }
});

const passwordResetForm = document.getElementById("passwordResetForm");

if (passwordResetForm) {
    passwordResetForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const newPassword = document.getElementById("newAdminPassword").value;
        const message = document.getElementById("passwordResetMessage");

        message.textContent = "Updating password...";

        const { error } = await supabaseClient.auth.updateUser({
            password: newPassword
        });

        if (error) {
            message.textContent = error.message;
        } else {
            message.textContent = "Password updated successfully. You can now log in.";
            passwordResetForm.reset();
        }
    });
}