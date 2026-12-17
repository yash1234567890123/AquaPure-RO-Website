const form = document.getElementById("productForm");

form.addEventListener("submit", async function(event) {

    event.preventDefault();

    const name = document.getElementById("name").value;
const price = document.getElementById("price").value;
const description = document.getElementById("description").value;
const image = document.getElementById("image").value;

    try {

        const response = await fetch(
            "https://aquapure-ro-website.onrender.com/products",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

               body: JSON.stringify({
 name,
 price,
 description,
 image
})
            }
        );

        const data = await response.json();

        alert(data.message);

        form.reset();

    } catch (error) {

        console.error(error);

        alert("Error connecting to server");

    }

});