/// <reference types="cypress" />

Cypress.on('uncaught:exception', () => false);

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
  prev: 'button[aria-label="Previous Page"]',
  pageInfo: 'span.-pageInfo'
};

const fill = (selector, value) => {
  cy.get(selector).clear();
  cy.get(selector).type(value);
};

const countNonEmptyRows = ($rows) =>
  Cypress.$($rows).filter((_, r) => r.innerText.trim().length > 0).length;

const deleteAllVisible = () => {
  cy.get('span[title="Delete"]').then(($btns) => {
    if ($btns.length === 0) return;
    cy.wrap($btns[0]).click();
    deleteAllVisible();
  });
};

const assertDisabledOrNotPresent = (selector) => {
  cy.get('body').then(($b) => {
    const $el = $b.find(selector);
    if ($el.length === 0) {
      expect($el.length, `${selector} not present`).to.equal(0);
    } else {
      const isDisabled =
        $el.is(':disabled') ||
        $el.prop('disabled') === true ||
        $el.attr('disabled') !== undefined ||
        $el.attr('aria-disabled') === 'true' ||
        $el.hasClass('disabled');
      expect(isDisabled, `${selector} should be disabled`).to.equal(true);
    }
  });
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

describe('Web Tables (wersja prosta, zgodna z checklistą)', () => {
  beforeEach(() => {
    cy.visit('https://demoqa.com/webtables');
    cy.get(S.rows).should('exist');
  });

  it('Pagination: skok inputem + stany krawędzi (Prev/Next)', () => {
    cy.get(S.pageSize).select('5');

    const base = Date.now();
    for (let i = 0; i < 8; i++) {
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
    assertDisabledOrNotPresent(S.prev);

    cy.get(S.pageInput).clear();
    cy.get(S.pageInput).type('999{enter}');

    assertDisabledOrNotPresent(S.next);

    cy.get(S.pageInput).clear();
    cy.get(S.pageInput).type('1{enter}');
    cy.get(S.pageInput).should('have.value', '1');
    assertDisabledOrNotPresent(S.prev);
  });

  it('Rows count selection', () => {
    const base = Date.now();
    for (let i = 0; i < 25; i++) {
      addWorkerQuick({
        firstName: `A${i}`,
        lastName: `B${i}`,
        email: `a${i}.${base}@ex.com`,
        age: '20',
        salary: '1000',
        department: 'HR'
      });
    }

    cy.get(S.pageSize)
      .find('option')
      .then(($opts) => {
        const values = Cypress.$.map(
          $opts, (o) => Number(o.value)).filter(Boolean);
        values.forEach((v) => {
          cy.get(S.pageSize).select(String(v));
          cy.get(S.rows).then(($rows) => {
            expect(countNonEmptyRows($rows)).to.be.at.most(v);
          });
        });
      });
  });

  it('Add a new worker + Search', () => {
    const email = `new.${Date.now()}@ex.com`;

    addWorkerQuick({
      firstName: 'Ala',
      lastName: 'Nowa',
      email,
      age: '25',
      salary: '2500',
      department: 'QA'
    });

    cy.get(S.search).clear();
    cy.get(S.search).type(email);

    cy.contains(S.cell, email)
      .should('have.length', 1)
      .parents(S.rows)
      .within(() => {
        cy.contains('Ala').should('exist');
        cy.contains('Nowa').should('exist');
        cy.contains('25').should('exist');
        cy.contains('2500').should('exist');
        cy.contains('QA').should('exist');
      });
  });

  it('Find a worker and edit it + Validate row data after editing', () => {
    const email = `edit.${Date.now()}@ex.com`;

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

    cy.contains(S.cell, email)
      .parents(S.rows)
      .within(() => {
        cy.get('span[title="Edit"]').click();
      });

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

  it('Delete a worker', () => {
    const email = `del.${Date.now()}@ex.com`;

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

  it('Delete all workers + verify empty state', () => {
    const base = Date.now();
    for (let i = 0; i < 6; i++) {
      addWorkerQuick({
        firstName: `Z${i}`,
        lastName: `K${i}`,
        email: `z${i}.${base}@ex.com`,
        age: '33',
        salary: '7777',
        department: 'Support'
      });
    }

    cy.get(S.pageSize).select('100');

    deleteAllVisible();

    cy.get('span[title="Delete"]').should('have.length', 0);
    cy.get(S.rows).then(($rows) => {
      expect(countNonEmptyRows($rows)).to.eq(0);
    });
  });

  it('Check the search by all column values', () => {
    const uniq = Date.now();
    const data = {
      firstName: 'Zenon',
      lastName: 'Kowal',
      email: `zen.${uniq}@ex.com`,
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
