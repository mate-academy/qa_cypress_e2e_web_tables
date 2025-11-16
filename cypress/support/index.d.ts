/// <reference types="cypress" />

type Worker = {
  firstName: string;
   lastName: string;
    age: string;
     email: string;
      salary: string;
       department: string;
}

declare namespace Cypress {
  interface Chainable<Subject> {
    clickElement(data: string): Chainable<any>
    typeInputByPlaceholder(text: string, placeholder: string): Chainable<any>
    assertNewUser(worker: Worker): Chainable<any>
    clickSubmitButton(): Chainable<any>
    assertResultOfSearchedWorker(searchString: string): Chainable<any>
    selectAmountOfRows(option: string): Chainable<any>
    assertAmountOfRows(option: string): Chainable<any>
    rowsSelectionInput(): Chainable<any>
    previousButton(): Chainable<any>
    nextButton(): Chainable<any>
    assertSwitchingPage(): Chainable<any>
    countWorkers(workers: Worker[]): Chainable<any>

  }
}