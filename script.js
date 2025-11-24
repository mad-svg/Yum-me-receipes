// Store all meals
let allMeals = [];

// Calculate BMR and generate meals
function generateMeals() {
    const height = parseFloat(document.getElementById('heightInput').value);
    const weight = parseFloat(document.getElementById('weightInput').value);
    const age = parseFloat(document.getElementById('ageInput').value);
    const gender = document.getElementById('genderSelect').value;
    const activity = document.getElementById('activitySelect').value;

    if (!height || !weight || !age) {
        alert('Please fill in all fields');
        return;
    }

    let bmr;
    if (gender === 'male') {
        bmr = 10 * weight + 6.25 * height - 5 * age + 5;
    } else {
        bmr = 10 * weight + 6.25 * height - 5 * age - 161;
    }

    const activityMultipliers = {
        'sedentary': 1.2,
        'light': 1.375,
        'moderate': 1.55,
        'active': 1.725,
        'very-active': 1.9
    };

    const dailyCalories = Math.round(bmr * activityMultipliers[activity]);

    const container = document.getElementById('mealsContainer');
    container.style.display = 'grid';
    container.innerHTML =
        `<div class="loading">Generating personalized meals for ${dailyCalories} calories per day...</div>`;

    fetchMeals();
}

// Fetch meals
async function fetchMeals() {
    try {
        const promises = [];
        for (let i = 0; i < 12; i++) {
            promises.push(fetch('https://www.themealdb.com/api/json/v1/1/random.php'));
        }

        const responses = await Promise.all(promises);
        const data = await Promise.all(responses.map(r => r.json()));

        allMeals = data.map(d => d.meals[0]).filter(meal => meal);
        displayMeals(allMeals);
    } catch (error) {
        console.error('Error fetching meals:', error);
        document.getElementById('mealsContainer').innerHTML =
            '<div class="loading">Error loading meals. Please try again later.</div>';
    }
}

// Display meals
function displayMeals(meals) {
    const container = document.getElementById('mealsContainer');

    if (meals.length === 0) {
        container.innerHTML = '<div class="loading">No meals found. Try again.</div>';
        return;
    }

    container.innerHTML = meals.map(meal => `
        <div class="meal-card" onclick="showMealDetail('${meal.idMeal}')">
            <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
            <div class="meal-card-content">
                <h3>${meal.strMeal}</h3>
                <p><strong>Category:</strong> ${meal.strCategory}</p>
                <p><strong>Area:</strong> ${meal.strArea}</p>
                <div class="meal-tags">
                    <span class="tag">${meal.strCategory}</span>
                    <span class="tag">${meal.strArea}</span>
                </div>
            </div>
        </div>
    `).join('');
}

// Show meal modal
async function showMealDetail(mealId) {
    try {
        const response = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${mealId}`);
        const data = await response.json();
        const meal = data.meals[0];

        document.getElementById('modalImage').src = meal.strMealThumb;

        let ingredients = [];
        for (let i = 1; i <= 20; i++) {
            if (meal[`strIngredient${i}`]) {
                ingredients.push(`${meal[`strIngredient${i}`]} - ${meal[`strMeasure${i}`]}`);
            }
        }

        document.getElementById('modalBody').innerHTML = `
            <h2>${meal.strMeal}</h2>
            <p><strong>Category:</strong> ${meal.strCategory} | <strong>Area:</strong> ${meal.strArea}</p>

            <h3>Ingredients:</h3>
            <ul>${ingredients.map(ing => `<li>${ing}</li>`).join('')}</ul>

            <h3>Instructions:</h3>
            <p>${meal.strInstructions}</p>

            ${meal.strYoutube ? `<p><strong>Video:</strong> <a href="${meal.strYoutube}" target="_blank">Watch on YouTube</a></p>` : ''}
        `;

        document.getElementById('mealModal').classList.add('active');
    } catch (error) {
        console.error('Error loading meal details:', error);
    }
}

function closeModal() {
    document.getElementById('mealModal').classList.remove('active');
}

document.getElementById('mealModal').addEventListener('click', function (e) {
    if (e.target === this) {
        closeModal();
    }
});

// Contact form
function submitForm(e) {
    e.preventDefault();
    alert('Thank you for your message! We will get back to you soon.');
    e.target.reset();
}
