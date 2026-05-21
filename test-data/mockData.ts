export const mockProducts = {
  success: {
    data: [
      { id: 1, name: 'Sauce Labs Backpack', price: 29.99, category: 'bags' },
      { id: 2, name: 'Sauce Labs Bike Light', price: 9.99, category: 'accessories' },
      { id: 3, name: 'Sauce Labs Bolt T-Shirt', price: 15.99, category: 'clothing' },
    ],
    total: 3,
  },
  empty: {
    data: [],
    total: 0,
  },
  error: {
    message: 'Internal Server Error',
    code: 500,
  },
};

export const mockUser = {
  id: 1,
  name: 'John Doe',
  email: 'john.doe@example.com',
  token: 'QpwL5tpe83ilfN2',
};

export const reqresUsers = {
  page1: {
    page: 1,
    per_page: 6,
    total: 12,
    data: [
      { id: 1, email: 'george.bluth@reqres.in', first_name: 'George', last_name: 'Bluth' },
      { id: 2, email: 'janet.weaver@reqres.in', first_name: 'Janet', last_name: 'Weaver' },
    ],
  },
};
