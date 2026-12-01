const { formatPrice, pluralizeItems } = require('./formatter');
const { createCart, addItem, removeItem, countItems } = require('./cart');
const { getQuantityDiscount, getCategoryDiscount, getTotal } = require('./pricing');

describe('formatPrice', () => {
  test('форматирует число с копейками', () => {
    expect(formatPrice(1234.5)).toBe('1 234,50 ₽');
  });

  test('бросает ошибку для не-числа', () => {
    expect(() => formatPrice('100')).toThrow('Amount must be a number');
  });
});

describe('pluralizeItems', () => {
  test('склоняет слово "товар" правильно', () => {
    expect(pluralizeItems(1)).toBe('1 товар');
    expect(pluralizeItems(3)).toBe('3 товара');
    expect(pluralizeItems(11)).toBe('11 товаров');
  });
});

describe('Cart', () => {
  test('createCart возвращает пустой массив', () => {
    expect(createCart()).toEqual([]);
  });

  test('addItem добавляет новый товар', () => {
    const cart = createCart();
    const item = { id: '1', title: 'Телефон', price: 1000, quantity: 1, category: 'electronics' };
    const newCart = addItem(cart, item);
    expect(newCart).toHaveLength(1);
    expect(newCart[0]).toEqual(item);
  });

  test('addItem увеличивает количество существующего товара', () => {
    const item = { id: '1', title: 'Телефон', price: 1000, quantity: 1, category: 'electronics' };
    let cart = createCart();
    cart = addItem(cart, item);
    cart = addItem(cart, item);
    expect(cart).toHaveLength(1);
    expect(cart[0].quantity).toBe(2);
  });

  test('removeItem удаляет товар по id', () => {
    let cart = [
      { id: '1', title: 'Телефон', price: 1000, quantity: 1, category: 'electronics' },
      { id: '2', title: 'Книга', price: 500, quantity: 1, category: 'books' }
    ];
    const newCart = removeItem(cart, '1');
    expect(newCart).toHaveLength(1);
    expect(newCart[0].id).toBe('2');
  });

  test('countItems считает общее количество единиц', () => {
    const cart = [ { id: '1', quantity: 2 }, { id: '2', quantity: 3 } ];
    expect(countItems(cart)).toBe(5);
  });
});

describe('Скидки', () => {
  test('getQuantityDiscount возвращает скидку', () => {
    expect(getQuantityDiscount({ price: 100, quantity: 1 })).toBe(0);
    expect(getQuantityDiscount({ price: 100, quantity: 3 })).toBe(15);
    expect(getQuantityDiscount({ price: 100, quantity: 5 })).toBe(50);
    expect(getQuantityDiscount({ price: 100, quantity: 10 })).toBe(150);
  });

  test('getCategoryDiscount даёт 5% на книги и 7% на электронику при subtotal >= 10000', () => {
    // Собираем корзину так, чтобы подытог был 10 000 (условие для электроники)
    const cart = [
      { id: '1', price: 2000, quantity: 2, category: 'books' },
      { id: '2', price: 3000, quantity: 2, category: 'electronics' }
    ];
    // Книги: 4000 * 0.05 = 200, Электроника: 6000 * 0.07 = 420. Итого 620.
    expect(getCategoryDiscount(cart)).toBe(620);
  });

  test('getTotal не уходит в минус', () => {
    // Искусственно создаем ситуацию с очень маленькой ценой и огромным количеством,
    // чтобы проверить, что Math.max(0, ...) спасает от отрицательного итога
    const tinyPriceCart = [{ id: '1', price: 0.01, quantity: 1000, category: 'electronics' }];
    expect(getTotal(tinyPriceCart)).toBeGreaterThanOrEqual(0);
  });

  test('getTotal для обычной корзины', () => {
    // 5 книг по 1000 = 5000. Скидка за кол-во 10% (500) + скидка на книги 5% (250). Итог 4250.
    const cart = [{ id: '1', price: 1000, quantity: 5, category: 'books' }];
    expect(getTotal(cart)).toBe(4250);
  });
});