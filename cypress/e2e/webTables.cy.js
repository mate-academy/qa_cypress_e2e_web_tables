/// <reference types="cypress" />

const S = {
  rows: '.rt-tr-group',
  cell: '.rt-td',
  addBtn: '#addNewRecordButton',
  search: '#searchBox',
  modal: '#registration-form-modal',
  firstName: '#firstName',
  lastName: '#lastName',
  email: '#userEmail',
  age: '#age',
  salary: '#salary',
  department: '#department',
  submit: '#submit',
  pageSize: 'select[aria-label="rows per page"]',
  pageInput: 'input[aria-label="jump to page"]',
  next: 'button[aria-label="Next Page"]',
  prev: 'button[aria-label="Previous Page"]'
};

const fill = (selector, value) => {
  cy.get(selector).clear();
  cy.get(selector).type(value);
};

const addWorkerQuick = (data) => {
  cy.get(S.addBtn).click();
  cy.get(S.modal).should('be.visible');

  fill(S.firstName, data.firstName);
  fill(S.lastName, data.lastName);
  fill(S.email, data.email);
  fill(S.age, data.age);
  fill(S.salary, data.salary);
  fill(S.department, data.department);

  cy.get(S.submit).click();
  cy.get(S.modal).should('not.exist');
};

describe('Web Tables (wersja prosta)', () => {
  beforeEach(() => {
    cy.visit('https://demoqa.com/webtables');
    cy.get(S.rows).should('exist');
  });

  it('Ustawianie liczby wierszy i podstawowa paginacja', () => {
    cy.get(S.pageSize).select('5');

    const base = Date.now();
    for (let i = 0; i < 6; i++) {
      addWorkerQuick({
        firstName: `Jan${i}`,
        lastName: `Test${i}`,
        email: `jan${i}.${base}@ex.com`,
        age: '30',
        salary: '1000',
        department: 'QA'
      });
    }

    cy.get(S.pageInput).should('have.value', '1');

    cy.get(S.next).click();
    cy.get(S.pageInput).should('have.value', '2');

    cy.get(S.prev).click();
    cy.get(S.pageInput).should('have.value', '1');
  });

  it('Dodanie nowego pracownika i wyszukiwanie', () => {
    const tag = Date.now();
    const email = `nowy.${tag}@ex.com`;

    addWorkerQuick({
      firstName: 'Ala',
      lastName: 'Nowa',
      email,
      age: '25',
      salary: '2000',
      department: 'QA'
    });

    cy.get(S.search).clear();
    cy.get(S.search).type(email);

    cy.contains(S.cell, email)
      .parents(S.rows)
      .within(() => {
        cy.contains('Ala').should('exist');
        cy.contains('Nowa').should('exist');
      });
  });

  it('Edycja istniejącego pracownika i walidacja danych w wierszu', () => {
    const tag = Date.now();
    const email = `edycja.${tag}@ex.com`;

    addWorkerQuick({
      firstName: 'Piotr',
      lastName: 'Stary',
      email,
      age: '40',
      salary: '3000',
      department: 'IT'
    });

    cy.get(S.search).clear();
    cy.get(S.search).type(email);

    cy.get('span[title="Edit"]').first().click();
    cy.get(S.modal).should('be.visible');

    fill(S.firstName, 'Piter');
    fill(S.lastName, 'Nowy');
    fill(S.age, '41');
    fill(S.salary, '3500');
    fill(S.department, 'QA');

    cy.get(S.submit).click();

    cy.get(S.search).clear();
    cy.get(S.search).type(email);

    cy.contains(S.cell, email)
      .parents(S.rows)
      .within(() => {
        cy.contains('Piter').should('exist');
        cy.contains('Nowy').should('exist');
        cy.contains('41').should('exist');
        cy.contains('3500').should('exist');
        cy.contains('QA').should('exist');
      });
  });

  it('Usunięcie jednego pracownika', () => {
    const tag = Date.now();
    const email = `del.${tag}@ex.com`;

    addWorkerQuick({
      firstName: 'Kasia',
      lastName: 'Del',
      email,
      age: '29',
      salary: '2200',
      department: 'QA'
    });

    cy.get(S.search).clear();
    cy.get(S.search).type(email);

    cy.contains(S.cell, email)
      .parents(S.rows)
      .within(() => {
        cy.get('span[title="Delete"]').click();
      });

    cy.contains(S.cell, email).should('not.exist');
  });

  it('Wyszukiwanie po różnych kolumnach (skrótowo)', () => {
    const tag = Date.now();
    const data = {
      firstName: 'Zenon',
      lastName: 'Kowal',
      email: `zen.${tag}@ex.com`,
      age: '33',
      salary: '7777',
      department: 'Support'
    };

    addWorkerQuick(data);

    cy.get(S.search).clear();
    cy.get(S.search).type(data.firstName);
    cy.contains(S.cell, data.firstName).should('exist');

    cy.get(S.search).clear();
    cy.get(S.search).type(data.lastName);
    cy.contains(S.cell, data.lastName).should('exist');

    cy.get(S.search).clear();
    cy.get(S.search).type(data.email);
    cy.contains(S.cell, data.email).should('exist');

    cy.get(S.search).clear();
    cy.get(S.search).type(data.age);
    cy.contains(S.cell, data.age).should('exist');

    cy.get(S.search).clear();
    cy.get(S.search).type(data.salary);
    cy.contains(S.cell, data.salary).should('exist');

    cy.get(S.search).clear();
    cy.get(S.search).type(data.department);
    cy.contains(S.cell, data.department).should('exist');
  });
});
