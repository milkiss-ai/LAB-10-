Маркет: интернет-магазин (Вариант 1)

Итоговый SPA-проект по дисциплине "Разработка web-приложений". Приложение показывает каталог товаров с поиском и фильтрами, страницу товара, корзину с расчётом скидки и НДС, оформление заказа с валидацией и страницу 404. Каталог загружается с публичного REST API DummyJSON через fetch, устаревшие запросы отменяются. Корзина хранится в localStorage и восстанавливается после перезагрузки страницы. Вёрстка адаптивная (1280, 768 и 375 px), стили изолированы через CSS Modules.

Стек

- React 19 и ReactDOM 19
- Vite 8 и @vitejs/plugin-react
- react-router-dom 7
- JavaScript, без TypeScript
- CSS Modules, CSS Grid, Flexbox, CSS-переменные
- oxlint

Маршруты

- / - каталог: поиск, фильтры по категории, цене и наличию, карточки товаров
- /product/:id - страница товара с кнопкой "Назад" и добавлением в корзину
- /cart - корзина: количество, удаление, очистка, скидка 7% от 5 000 ₽, НДС 20%
- /checkout - оформление заказа: имя, email, телефон, адрес, способ получения, комментарий до 200 символов
- любой другой адрес - страница 404 со ссылкой на каталог

Поиск срабатывает через 300 мс после остановки ввода (useDebounce), предыдущий запрос отменяется через AbortController. Запросы на кириллице ищут по русским названиям по всему каталогу, латинские уходят в /products/search DummyJSON.

Названия и описания товаров даны на русском (словарь src/utils/productTranslations.js, ключ: id товара, всего 194 товара). Категории переведены в src/utils/categories.js.

Структура проекта

    public/
      favicon.svg
      logo.svg
      placeholder.svg
      fonts/                    // шрифт Science Gothic
    src/
      api/
        client.js               // запросы к DummyJSON, таймаут, повтор, AbortSignal
      components/
        FilterBar/              // поиск и фильтры
        Layout/                 // общая разметка: шапка, меню, футер, Outlet
        ProductCard/            // карточка товара
        StatusView/             // загрузка, ошибка, пустой список
      context/
        CartContext.jsx         // корзина в Context API и localStorage
      hooks/
        useDebounce.js          // задержка 300 мс
      pages/
        HomePage.jsx
        ProductPage.jsx
        CartPage.jsx
        CheckoutPage.jsx
        NotFoundPage.jsx
      styles/
        variables.css           // @font-face, CSS-переменные, базовые стили
      utils/
        calculations.js         // курс валюты, скидка, НДС
        categories.js           // русские названия категорий
        formatters.js           // форматирование сумм
        images.js               // прокси для картинок и заглушка
        productTranslations.js  // русские названия и описания товаров
        validators.js           // функции валидации
      App.jsx                   // маршруты
      main.jsx                  // точка входа, BrowserRouter, CartProvider
    .env.example                // шаблон переменных окружения
    .gitignore
    index.html
    package.json
    vite.config.js              // плагин React и прокси /cdn-images
    README.md

Запуск

Нужен установленный Node.js.

- установить зависимости: npm install
- запустить dev-сервер: npm run dev

Открой http://localhost:5173. Если порт занят, Vite выберет следующий свободный.

Проверка кода и сборка:

- npm run lint - проверка кода линтером
- npm run build - production-сборка в папку dist
- npm run preview - посмотреть собранный сайт

Переменные окружения

По умолчанию используется адрес https://dummyjson.com, ключ не нужен. Чтобы поменять адрес API, скопируй .env.example в .env и укажи VITE_API_BASE_URL. Файл .env в репозиторий не попадает.

Данные и ограничения

- Товары загружаются с API DummyJSON: каталог целиком (194 товара), товар по id, поиск по латинице.
- В каталоге есть 4 товара с нулевым остатком: на карточке стоит "Нет в наличии", кнопка "В корзину" отключена, фильтр "Только в наличии" их скрывает.
- Цены в API указаны в долларах. Они переводятся в рубли по курсу 83,45 ₽ за 1 USD (курс ЦБ РФ на 19.12.2026, константа USD_RATE в src/utils/calculations.js).
- Картинки товаров идут через прокси Vite /cdn-images: он перенаправляет запросы на cdn.dummyjson.com. Это работает в npm run dev и npm run preview.
- Корзина хранится в localStorage под ключом cart. Чтобы сбросить её, очисти Site Data в DevTools (Application / Local Storage) либо выполни в консоли localStorage.removeItem('cart') и перезагрузи страницу.
- Скидка 7% действует при сумме заказа от 5 000 ₽, НДС 20% считается от суммы после скидки.
