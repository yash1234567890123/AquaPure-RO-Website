const form = document.getElementById("contactForm");
console.log("Script Loaded");

form.addEventListener("submit", async function(event){
    console.log("Form Submitted");

    event.preventDefault();

    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const phone = document.getElementById("phone").value;
    const message = document.getElementById("message").value;

    try {
        console.log("About to send request");
        const response = await fetch("https://aquapure-ro-website.onrender.com/inquiry", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                name,
                email,
                phone,
                message
            })

        });
        console.log("Request completed");
        const data = await response.json();

        alert(data.message);

        form.reset();

    } catch (error) {

        console.error(error);

        alert("Error connecting to server");

    }

});
// Mobile navigation menu
const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector("#mainNav");

if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", () => {
        const isOpen = mainNav.classList.toggle("active");
        menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    // Close menu when a navigation link is clicked
    mainNav.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            mainNav.classList.remove("active");
            menuToggle.setAttribute("aria-expanded", "false");
        });
    });
}
