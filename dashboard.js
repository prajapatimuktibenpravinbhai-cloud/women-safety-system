
document.addEventListener("DOMContentLoaded", function () {

    // 1. SAFE LOCAL STORAGE HELPERS

    function readStorage(key, fallback) {
        try {
            const value = localStorage.getItem(key);
            return value ? JSON.parse(value) : fallback;
        } catch (error) {
            console.error("Unable to read localStorage key:", key, error);
            return fallback;
        }
    }

    function writeStorage(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error("Unable to save localStorage key:", key, error);
            alert("Your browser could not save this information. Please check browser storage settings.");
            return false;
        }
    }


    // 2. USER DETAILS

    const user = readStorage("currentUser", {}) || {};

    const userName =
        user.name ||
        user.fullName ||
        user.username ||
        "User";

    const userPhone =
        user.phone ||
        user.phoneNumber ||
        user.mobile ||
        "";

    const firstLetter = userName.charAt(0).toUpperCase();

    const userNameElements = [
        "headerUserName",
        "topUserName",
        "profileName",
        "detailName"
    ];

    userNameElements.forEach(function (id) {
        const element = document.getElementById(id);

        if (element) {
            element.textContent = userName;
        }
    });

    const detailPhone = document.getElementById("detailPhone");

    if (detailPhone) {
        detailPhone.textContent = userPhone || "Not added";
    }

    document.querySelectorAll(".avatar, .profile-avatar")
        .forEach(function (avatar) {
            avatar.textContent = firstLetter;
        });


    // 3. SLIDE-OUT NAVIGATION DRAWER

    const menuToggle = document.getElementById("menuToggle");
    const sidebar = document.getElementById("sidebar");
    const drawerOverlay = document.getElementById("drawerOverlay");

    function openDrawer() {

        if (!sidebar || !drawerOverlay) return;

        sidebar.classList.add("open");
        drawerOverlay.classList.add("show");

        if (menuToggle) {
            menuToggle.setAttribute("aria-expanded", "true");
        }

        document.body.classList.add("drawer-open");
    }

    function closeDrawer() {

        if (!sidebar || !drawerOverlay) return;

        sidebar.classList.remove("open");
        drawerOverlay.classList.remove("show");

        if (menuToggle) {
            menuToggle.setAttribute("aria-expanded", "false");
        }

        document.body.classList.remove("drawer-open");
    }

    if (menuToggle) {

        menuToggle.addEventListener("click", function () {

            if (sidebar && sidebar.classList.contains("open")) {
                closeDrawer();
            } else {
                openDrawer();
            }

        });

    }

    if (drawerOverlay) {
        drawerOverlay.addEventListener("click", closeDrawer);
    }

    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape") {
            closeDrawer();
        }

    });


    // 4. DASHBOARD SECTION NAVIGATION

    const navLinks = document.querySelectorAll(".nav-link[data-section]");
    const pageSections = document.querySelectorAll(".page-section");

    function showSection(sectionId) {

        const targetSection = document.getElementById(sectionId);

        if (!targetSection ||
            !targetSection.classList.contains("page-section")) {

            console.warn("Dashboard section was not found:", sectionId);
            return;
        }

        pageSections.forEach(function (section) {
            section.classList.remove("active");
        });

        navLinks.forEach(function (link) {
            link.classList.remove("active");
        });

        targetSection.classList.add("active");

        const activeLink = document.querySelector(
            '.nav-link[data-section="' + sectionId + '"]'
        );

        if (activeLink) {
            activeLink.classList.add("active");
        }

        closeDrawer();

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    navLinks.forEach(function (link) {

        link.addEventListener("click", function (event) {

            event.preventDefault();

            showSection(link.getAttribute("data-section"));

        });

    });


    // 5. HOME PAGE QUICK ACTIONS

    document.querySelectorAll("[data-go]").forEach(function (button) {

        button.addEventListener("click", function () {

            showSection(button.getAttribute("data-go"));

        });

    });


    // 6. NOTIFICATIONS BUTTON

    const notificationBtn = document.getElementById("notificationBtn");

    if (notificationBtn) {

        notificationBtn.addEventListener("click", function () {

            showSection("notifications");

        });

    }


    // 7. LOCATION PERMISSION

    const locationPopup = document.getElementById("locationPopup");

    const allowLocationBtn =
        document.getElementById("allowLocationBtn");

    const laterLocationBtn =
        document.getElementById("laterLocationBtn");

    const enableLocationHelpBtn =
        document.getElementById("enableLocationHelpBtn");


    function closeLocationPopup() {

        if (locationPopup) {
            locationPopup.style.display = "none";
        }

    }


    function requestLocation() {

        if (!navigator.geolocation) {

            alert("Your browser does not support location services.");
            return;

        }

        if (!window.isSecureContext) {

            alert("Location access usually requires HTTPS or localhost. Please open the website securely.");
            return;

        }

        navigator.geolocation.getCurrentPosition(

            function (position) {

                try {

                    localStorage.setItem(
                        "userLatitude",
                        String(position.coords.latitude)
                    );

                    localStorage.setItem(
                        "userLongitude",
                        String(position.coords.longitude)
                    );

                } catch (error) {

                    console.error("Could not save location:", error);

                }

                closeLocationPopup();

                alert("Location enabled successfully!");

            },

            function (error) {

                if (error.code === 1) {

                    alert("Location permission was denied. You can enable it later from your browser settings.");

                } else if (error.code === 2) {

                    alert("Your current location is unavailable. Please try again later.");

                } else {

                    alert("Location request timed out. Please try again.");

                }

            },

            {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 60000
            }

        );

    }


    // Show location permission popup when dashboard opens

    if (locationPopup) {
        locationPopup.style.display = "flex";
    }

    if (allowLocationBtn) {
        allowLocationBtn.addEventListener("click", requestLocation);
    }

    if (laterLocationBtn) {
        laterLocationBtn.addEventListener("click", closeLocationPopup);
    }

    if (enableLocationHelpBtn) {
        enableLocationHelpBtn.addEventListener("click", requestLocation);
    }


    // 8. LOGOUT BUTTONS

    function logout() {

        if (!confirm("Are you sure you want to logout?")) {
            return;
        }

        localStorage.removeItem("currentUser");

        window.location.href = "login.html";

    }

    const logoutBtn = document.getElementById("logoutBtn");

    const settingsLogout =
        document.getElementById("settingsLogout");

    if (logoutBtn) {
        logoutBtn.addEventListener("click", logout);
    }

    if (settingsLogout) {
        settingsLogout.addEventListener("click", logout);
    }


    // 9. TRUSTED CONTACTS - OPEN / CLOSE FORM

    const addContactBtn =
        document.getElementById("addContactBtn");

    const contactForm =
        document.getElementById("contactForm");

    const contactList =
        document.getElementById("contactList");


    if (addContactBtn && contactForm) {

        addContactBtn.addEventListener("click", function () {

            contactForm.classList.toggle("hidden");

            if (!contactForm.classList.contains("hidden")) {

                const nameInput =
                    document.getElementById("contactName");

                if (nameInput) {
                    nameInput.focus();
                }

            }

        });

    }


    // 10. LOAD, SAVE AND DISPLAY TRUSTED CONTACTS

    let trustedContacts = readStorage("trustedContacts", []);

    if (!Array.isArray(trustedContacts)) {
        trustedContacts = [];
    }


    function displayContacts() {

        if (!contactList) return;

        contactList.innerHTML = "";

        if (trustedContacts.length === 0) {

            const emptyMessage = document.createElement("p");

            emptyMessage.className = "note";

            emptyMessage.textContent =
                "No trusted contacts added yet.";

            contactList.appendChild(emptyMessage);

            return;
        }


        trustedContacts.forEach(function (contact) {

            const contactCard = document.createElement("div");

            contactCard.className = "contact-item";


            const name = document.createElement("strong");

            name.textContent =
                contact.name || "Unnamed Contact";


            const phone = document.createElement("p");

            phone.textContent =
                contact.phone || "No phone number";


            contactCard.appendChild(name);

            contactCard.appendChild(phone);

            contactList.appendChild(contactCard);

        });

    }


    // SAVE CONTACT FORM

    if (contactForm) {

        contactForm.addEventListener("submit", function (event) {

            event.preventDefault();


            const nameInput =
                document.getElementById("contactName");

            const phoneInput =
                document.getElementById("contactPhone");


            const name = nameInput
                ? nameInput.value.trim()
                : "";

            const phone = phoneInput
                ? phoneInput.value.trim()
                : "";


            if (!name || !phone) {

                alert("Please enter the contact name and phone number.");

                return;
            }


            // Validate phone number

            const cleanPhone = phone.replace(/[\s()-]/g, "");

            if (!/^\+?[0-9]{7,15}$/.test(cleanPhone)) {

                alert("Please enter a valid phone number (7 to 15 digits).");

                return;
            }


            trustedContacts.push({
                name: name,
                phone: phone
            });


            if (!writeStorage("trustedContacts", trustedContacts)) {

                trustedContacts.pop();

                return;
            }


            contactForm.reset();

            contactForm.classList.add("hidden");

            displayContacts();

            alert("Trusted contact saved successfully!");

        });

    }


    // DISPLAY SAVED CONTACTS WHEN PAGE OPENS

    displayContacts();


    // 11. SOS SHORTCUT

    // The SOS button opens the phone dialer for emergency number 112.
    // It does not automatically send SMS or location to trusted contacts.

    const sosButton = document.querySelector(
        ".sos-round-button"
    );

    if (sosButton) {

        sosButton.setAttribute(
            "aria-label",
            "Open phone dialer to call emergency number 112"
        );

    }

});
