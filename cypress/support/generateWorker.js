const { faker } = require('@faker-js/faker');

function generateWorker() {
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();
  const randomNumber = faker.number.int({ min: 1000, max: 9999 });
  const age = faker.number.int({ min: 18, max: 80 });
  const email = firstName + randomNumber + '@example.com';
  const salary = faker.number.int({ min: 5000, max: 15000 });
  const department = faker.commerce.department();

  return {
    firstName,
    lastName,
    email,
    age,
    salary,
    department
  };
}

module.exports = generateWorker;
