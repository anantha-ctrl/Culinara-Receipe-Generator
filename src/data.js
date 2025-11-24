import { faker } from '@faker-js/faker';

const CATEGORIES = ['Breakfast', 'Lunch', 'Dinner', 'Dessert', 'Healthy'];
const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

// Fallback data to ensure stability if faker.food is unavailable
const DISH_NAMES = [
  'Spicy Thai Basil Chicken', 'Creamy Mushroom Risotto', 'Classic Beef Burger',
  'Vegetarian Buddha Bowl', 'Grilled Salmon with Asparagus', 'Chocolate Lava Cake',
  'Avocado Toast with Poached Egg', 'Homemade Pepperoni Pizza', 'Chicken Tikka Masala',
  'Fresh Greek Salad', 'Blueberry Pancakes', 'Beef Tacos', 'Lobster Bisque',
  'Vegetable Stir Fry', 'Tiramisu', 'Caesar Salad', 'Pasta Carbonara',
  'Roasted Vegetable Quinoa', 'Shrimp Scampi', 'Butternut Squash Soup'
];

const INGREDIENTS = [
  'Salt', 'Pepper', 'Olive Oil', 'Garlic', 'Onion', 'Chicken Breast',
  'Beef', 'Tomato', 'Cheese', 'Flour', 'Sugar', 'Butter', 'Eggs',
  'Milk', 'Rice', 'Pasta', 'Basil', 'Oregano', 'Paprika', 'Lemon',
  'Soy Sauce', 'Ginger', 'Spinach', 'Mushrooms', 'Avocado', 'Salmon'
];

export function generateRecipes(count = 12) {
  return Array.from({ length: count }, () => {
    const category = faker.helpers.arrayElement(CATEGORIES);
    return {
      id: faker.string.uuid(),
      // Use local array instead of faker.food.dish() to prevent crashes
      title: faker.helpers.arrayElement(DISH_NAMES), 
      // Use lorem instead of faker.food.description()
      description: faker.lorem.paragraph(), 
      image: faker.image.urlLoremFlickr({ category: 'food', width: 600, height: 400 }),
      category: category,
      rating: faker.number.float({ min: 3.5, max: 5, multipleOf: 0.1 }),
      reviews: faker.number.int({ min: 10, max: 500 }),
      time: faker.number.int({ min: 15, max: 120 }), // minutes
      difficulty: faker.helpers.arrayElement(DIFFICULTIES),
      calories: faker.number.int({ min: 200, max: 1200 }),
      ingredients: Array.from({ length: faker.number.int({ min: 4, max: 12 }) }, () => 
        // Use local array instead of faker.food.ingredient()
        `${faker.helpers.arrayElement(INGREDIENTS)} - ${faker.number.int({ min: 1, max: 200 })} ${faker.helpers.arrayElement(['g', 'ml', 'tbsp', 'tsp', 'cup'])}`
      ),
      instructions: Array.from({ length: faker.number.int({ min: 3, max: 8 }) }, () => 
        faker.lorem.sentence()
      ),
      chef: faker.person.fullName()
    };
  });
}
