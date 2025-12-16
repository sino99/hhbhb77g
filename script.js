document.addEventListener("DOMContentLoaded", function() {
  // Изменение шапки при скролле
  const header = document.querySelector(".header");

  function checkScroll() {
    if (window.scrollY > 100) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
  }

  checkScroll();
  window.addEventListener("scroll", checkScroll);

  // Табы меню и фильтрация по категориям
  const menuTabs = document.querySelectorAll(".menu-tab");
  const menuItems = document.querySelectorAll(".menu-item");

  function animateItems(items) {
    items.forEach((item, index) => {
      setTimeout(() => {
        item.classList.add("show");
        if (window.innerWidth <= 768) {
          item.style.animationDelay = `${index * 30}ms`;
        }
      }, index * 50);
    });
  }

  function filterMenu(category) {
    menuItems.forEach(item => {
      item.classList.remove("show");
      if (window.innerWidth <= 768) {
        item.style.opacity = "0";
        item.style.transform = "translateY(10px)";
      }
      setTimeout(() => {
        item.style.display = "none";
      }, 300);
    });

    setTimeout(() => {
      let itemsToShow = [];

      if (category === "Все" || category === "All" || category === "Ҳама" || category === "所有") {
        itemsToShow = Array.from(menuItems);
      } else {
        itemsToShow = Array.from(menuItems).filter(item => {
          const itemCategory = item.querySelector(".menu-item-category").textContent.trim();
          return itemCategory === category ||
                 (category === "Хот-доги" && itemCategory.includes("хот дог")) ||
                 (category === "Hot Dogs" && itemCategory.includes("Hot Dog")) ||
                 (category === "Хот-догҳо" && itemCategory.includes("Хот-дог")) ||
                 (category === "热狗" && itemCategory.includes("热狗")) ||
                 (category === "Соусы" && itemCategory.includes("соус")) ||
                 (category === "Sauces" && itemCategory.includes("Sauce")) ||
                 (category === "Соусҳо" && itemCategory.includes("Соус")) ||
                 (category === "酱汁" && itemCategory.includes("酱"));
        });
      }

      itemsToShow.forEach(item => {
        item.style.display = "block";
        if (window.innerWidth <= 768) {
          setTimeout(() => {
            item.style.opacity = "1";
            item.style.transform = "translateY(0)";
            item.classList.add("show");
          }, 50);
        }
      });

      animateItems(itemsToShow);
      
      if (window.innerWidth <= 768 && itemsToShow.length > 0) {
        setTimeout(() => {
          document.querySelector('#menu').scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          });
        }, 100);
      }
    }, 300);
  }

  menuTabs.forEach(tab => {
    tab.addEventListener("click", function() {
      menuTabs.forEach(t => t.classList.remove("active"));
      this.classList.add("active");

      const category = this.textContent.trim();
      filterMenu(category);
      
      if (window.innerWidth <= 768) {
        setTimeout(() => {
          this.scrollIntoView({
            behavior: 'smooth',
            block: 'nearest',
            inline: 'center'
          });
        }, 300);
      }
    });
  });

  setTimeout(() => {
    menuItems.forEach(item => {
      item.style.display = "block";
    });
    animateItems(menuItems);
  }, 300);

  // Плавная прокрутка
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener("click", function(e) {
      e.preventDefault();
      if (this.getAttribute("href") === "#") return;

      const targetElement = document.querySelector(this.getAttribute("href"));
      if (targetElement) {
        window.scrollTo({
          top: targetElement.offsetTop - 80,
          behavior: "smooth"
        });
      }
    });
  });

  // Корзина
  const cartModal = document.getElementById("cartModal");
  const cartItemsContainer = document.getElementById("cartItems");
  const cartTotalPrice = document.getElementById("cartTotalPrice");
  const orderTotal = document.getElementById("orderTotal");
  const closeModal = document.querySelector(".close-modal");
  const cartIcon = document.querySelectorAll(".cart-icon");
  const cartCount = document.querySelector(".cart-count");
  const checkoutForm = document.getElementById("checkoutForm");
  const orderTypeBtns = document.querySelectorAll(".order-type-btn");
  const addressGroup = document.getElementById("addressGroup");
  const pickupGroup = document.getElementById("pickupGroup");
  const paymentMethods = document.querySelectorAll(".payment-method");
  const submitOrder = document.getElementById("submitOrder");

  let cart = [];
  let totalPrice = 0;
  let orderType = "delivery";
  let paymentMethod = "cash";

  cartIcon.forEach(icon => {
    icon.addEventListener("click", function(e) {
      e.preventDefault();
      updateCartModal();
      cartModal.style.display = "flex";
      document.body.style.overflow = "hidden";
    });
  });

  closeModal.addEventListener("click", function() {
    cartModal.style.display = "none";
    document.body.style.overflow = "auto";
  });

  window.addEventListener("click", function(e) {
    if (e.target === cartModal) {
      cartModal.style.display = "none";
      document.body.style.overflow = "auto";
    }
  });

  // Выбор типа заказа
  orderTypeBtns.forEach(btn => {
    btn.addEventListener("click", function() {
      orderTypeBtns.forEach(b => b.classList.remove("active"));
      this.classList.add("active");
      orderType = this.dataset.type;

      if (orderType === "delivery") {
        addressGroup.style.display = "block";
        pickupGroup.style.display = "none";
      } else {
        addressGroup.style.display = "none";
        pickupGroup.style.display = "block";
      }
    });
  });

  // Выбор способа оплаты
  paymentMethods.forEach(method => {
    method.addEventListener("click", function() {
      paymentMethods.forEach(m => m.classList.remove("active"));
      this.classList.add("active");
      paymentMethod = this.dataset.method;
    });
  });

  // Обновление корзины в модальном окне
  function updateCartModal() {
    cartItemsContainer.innerHTML = "";
    totalPrice = 0;

    if (cart.length === 0) {
      const currentLang = document.documentElement.lang || 'ru';
      const emptyCartText = {
        ru: "Ваша корзина пуста",
        en: "Your cart is empty",
        tg: "Корзинаи шумо холӣ",
        zh: "您的购物车是空的"
      }[currentLang] || "Ваша корзина пуста";
      
      cartItemsContainer.innerHTML = `<div class="empty-cart">${emptyCartText}</div>`;
      cartTotalPrice.textContent = "0 TJS";
      orderTotal.textContent = "0 TJS";
      submitOrder.disabled = true;
      return;
    }

    cart.forEach((item, index) => {
      const cartItemElement = document.createElement("div");
      cartItemElement.className = "cart-item";
      cartItemElement.innerHTML = `
        <div class="cart-item-image-container">
          <img src="${item.img}" alt="${item.name}" class="cart-item-image">
        </div>
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">${item.price} TJS</div>
        </div>
        <div class="cart-item-quantity">
          <button class="quantity-btn minus" data-index="${index}">-</button>
          <span class="quantity-value">${item.quantity}</span>
          <button class="quantity-btn plus" data-index="${index}">+</button>
        </div>
        <div class="remove-item" data-index="${index}">
          <i class="fas fa-trash"></i>
        </div>
      `;
      cartItemsContainer.appendChild(cartItemElement);
      totalPrice += item.price * item.quantity;
    });

    cartTotalPrice.textContent = `${totalPrice} TJS`;
    orderTotal.textContent = `${totalPrice} TJS`;
    submitOrder.disabled = false;

    document.querySelectorAll(".quantity-btn.minus").forEach(btn => {
      btn.addEventListener("click", function() {
        const index = parseInt(this.dataset.index);
        if (cart[index].quantity > 1) {
          cart[index].quantity--;
          showToast(`Уменьшено количество "${cart[index].name}"`);
        } else {
          const removedItem = cart[index].name;
          cart.splice(index, 1);
          showToast(`Удалено "${removedItem}" из корзины`);
        }
        updateCart();
      });
    });

    document.querySelectorAll(".quantity-btn.plus").forEach(btn => {
      btn.addEventListener("click", function() {
        const index = parseInt(this.dataset.index);
        cart[index].quantity++;
        showToast(`Увеличено количество "${cart[index].name}"`);
        updateCart();
      });
    });

    document.querySelectorAll(".remove-item").forEach(btn => {
      btn.addEventListener("click", function() {
        const index = parseInt(this.dataset.index);
        const removedItem = cart[index].name;
        cart.splice(index, 1);
        showToast(`Удалено "${removedItem}" из корзины`);
        updateCart();
      });
    });
  }

  function updateCart() {
    let count = 0;
    cart.forEach(item => {
      count += item.quantity;
    });

    cartCount.textContent = count;
    updateCartModal();
    localStorage.setItem("cart", JSON.stringify(cart));
  }

  function loadCart() {
    const savedCart = localStorage.getItem("cart");
    if (savedCart) {
      cart = JSON.parse(savedCart);
      updateCart();
    }
  }

  function showToast(message, type = "success") {
    const toastContainer = document.getElementById("toastContainer");
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <i class="fas fa-${type === "success" ? "check" : type === "error" ? "times" : "exclamation"}"></i>
      <span>${message}</span>
    `;
    toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3000);
  }

  function getPaymentMethodName(method) {
    const currentLang = document.documentElement.lang || 'ru';
    
    if (currentLang === 'en') {
      switch(method) {
        case "cash": return "Cash";
        case "ds": return "Dushanbe City";
        case "alif": return "Alif";
        default: return "Unknown";
      }
    } else if (currentLang === 'tg') {
      switch(method) {
        case "cash": return "Нақд";
        case "ds": return "Душанбе Сити";
        case "alif": return "Алиф";
        default: return "Номаълум";
      }
    } else if (currentLang === 'zh') {
      switch(method) {
        case "cash": return "现金";
        case "ds": return "杜尚别城市";
        case "alif": return "阿里夫";
        default: return "未知";
      }
    } else {
      switch(method) {
        case "cash": return "Наличные";
        case "ds": return "Душанбе Сити";
        case "alif": return "Алиф";
        default: return "Неизвестно";
      }
    }
  }

  checkoutForm.addEventListener("submit", function(e) {
    e.preventDefault();
    const phoneInput = document.getElementById("phone");
    if (!phoneInput.checkValidity()) {
      const currentLang = document.documentElement.lang || 'ru';
      const errorText = {
        ru: "Пожалуйста, введите корректный номер телефона (9 цифр)",
        en: "Please enter a valid phone number (9 digits)",
        tg: "Лутфан рақами телефони дурустро ворид кунед (9 рақам)",
        zh: "请输入有效的电话号码（9位数字）"
      }[currentLang] || "Пожалуйста, введите корректный номер телефона (9 цифр)";
      
      showToast(errorText, "error");
      phoneInput.focus();
      return;
    }

    const name = document.getElementById("name").value;
    const phone = "+992" + document.getElementById("phone").value;
    const address = orderType === "delivery" 
      ? document.getElementById("address").value 
      : document.getElementById("pickupLocation").value;
    const comments = document.getElementById("comments").value;

    let message = `Новый заказ из SaFar:\n\n`;
    message += `Имя: ${name}\nТелефон: ${phone}\nТип заказа: ${orderType === "delivery" ? "Доставка" : "Самовывоз"}\nАдрес: ${address}\nСпособ оплаты: ${getPaymentMethodName(paymentMethod)}\nКомментарий: ${comments || "нет"}\n\nЗаказ:\n`;

    cart.forEach(item => {
      message += `${item.name} - ${item.quantity} x ${item.price} TJS = ${item.quantity * item.price} TJS\n`;
    });

    message += `\nИтого: ${totalPrice} TJS`;

    const botToken = "8491592583:AAGMhSt8TYXgbgpYkOdwzhSb8xMhfmlQgIs";
    const chatId = "6699477803";
    const url = `https://api.telegram.org/bot${botToken}/sendMessage?chat_id=${chatId}&text=${encodeURIComponent(message)}`;

    showToast("Отправляем ваш заказ...", "warning");

    fetch(url)
      .then(response => response.json())
      .then(data => {
        if (data.ok) {
          const currentLang = document.documentElement.lang || 'ru';
          const successText = {
            ru: "Ваш заказ успешно оформлен! Мы свяжемся с вами в ближайшее время.",
            en: "Your order has been successfully placed! We will contact you soon.",
            tg: "Фармоиши шумо бо муваффақият тасдиқ шуд! Мо ба зудӣ бо шумо тамос мегирем.",
            zh: "您的订单已成功提交！我们将尽快与您联系。"
          }[currentLang] || "Ваш заказ успешно оформлен! Мы свяжемся с вами в ближайшее время.";
          
          showToast(successText);
          cart = [];
          updateCart();
          cartModal.style.display = "none";
          document.body.style.overflow = "auto";
          checkoutForm.reset();
        } else {
          const errorText = {
            ru: "Произошла ошибка при оформлении заказа. Пожалуйста, попробуйте еще раз или свяжитесь с нами по телефону.",
            en: "An error occurred while placing your order. Please try again or contact us by phone.",
            tg: "Ҳангоми тасдиқи фармоиш хато рух дод. Лутфан бори дигар кӯшиш кунед ё бо мо тамос гиред.",
            zh: "下单时发生错误。请重试或通过电话联系我们。"
          }[currentLang] || "Произошла ошибка при оформлении заказа. Пожалуйста, попробуйте еще раз или свяжитесь с нами по телефону.";
          
          showToast(errorText, "error");
        }
      })
      .catch(error => {
        console.error("Error:", error);
        const errorText = {
          ru: "Произошла ошибка при оформлении заказа. Пожалуйста, попробуйте еще раз или свяжитесь с нами по телефону.",
          en: "An error occurred while placing your order. Please try again or contact us by phone.",
          tg: "Ҳангоми тасдиқи фармоиш хато рух дод. Лутфан бори дигар кӯшиш кунед ё бо мо тамос гиред.",
          zh: "下单时发生错误。请重试或通过电话联系我们。"
        }[document.documentElement.lang || 'ru'] || "Произошла ошибка при оформлении заказа. Пожалуйста, попробуйте еще раз или свяжитесь с нами по телефону.";
        
        showToast(errorText, "error");
      });
  });

  // Добавление товаров в корзину с фото
  const addButtons = document.querySelectorAll(".menu-item-btn");

  addButtons.forEach(button => {
    button.addEventListener("click", function() {
      const productCard = this.closest(".menu-item");
      const productName = productCard.querySelector(".menu-item-name").textContent;
      const productPrice = parseFloat(productCard.querySelector(".menu-item-price").textContent);

      let imgStyle = productCard.querySelector(".menu-item-img").style.backgroundImage;
      let productImg = imgStyle.slice(5, -2);

      const existingItemIndex = cart.findIndex(item => item.name === productName);

      if (existingItemIndex !== -1) {
        cart[existingItemIndex].quantity++;
        const currentLang = document.documentElement.lang || 'ru';
        const toastText = {
          ru: `Добавлено еще "${productName}" в корзину`,
          en: `Added another "${productName}" to cart`,
          tg: `Боз як "${productName}" ба корзина илова шуд`,
          zh: `又添加了一个 "${productName}" 到购物车`
        }[currentLang] || `Добавлено еще "${productName}" в корзину`;
        
        showToast(toastText);
      } else {
        cart.push({
          name: productName,
          price: productPrice,
          quantity: 1,
          img: productImg
        });
        const currentLang = document.documentElement.lang || 'ru';
        const toastText = {
          ru: `"${productName}" добавлен в корзину`,
          en: `"${productName}" added to cart`,
          tg: `"${productName}" ба корзина илова шуд`,
          zh: `"${productName}" 已添加到购物车`
        }[currentLang] || `"${productName}" добавлен в корзину`;
        
        showToast(toastText);
      }

      updateCart();

      this.classList.add('added');
      setTimeout(() => {
        this.classList.remove('added');
      }, 300);

      this.style.transform = "scale(1.2)";
      setTimeout(() => {
        this.style.transform = "";
      }, 200);

      if (productImg) {
        const productImgElement = document.createElement("div");
        productImgElement.style.position = "fixed";
        productImgElement.style.width = "50px";
        productImgElement.style.height = "50px";
        productImgElement.style.borderRadius = "50%";
        productImgElement.style.backgroundImage = `url(${productImg})`;
        productImgElement.style.backgroundSize = "cover";
        productImgElement.style.backgroundPosition = "center";
        productImgElement.style.zIndex = "1000";

        const rect = productCard.getBoundingClientRect();
        productImgElement.style.top = rect.top + "px";
        productImgElement.style.left = rect.left + "px";
        productImgElement.className = "flying-item";

        document.body.appendChild(productImgElement);

        setTimeout(() => {
          productImgElement.remove();
        }, 600);
      }
    });
  });

  // ========== КРЕАТИВНЫЙ ПОИСК ==========
  const searchToggle = document.querySelector('.search-toggle');
  const searchModal = document.querySelector('.search-modal');
  const closeSearchModal = document.querySelector('.close-search-modal');
  const searchInputModal = document.getElementById('searchInputModal');
  const searchResultsModal = document.getElementById('searchResultsModal');
  const searchCategories = document.querySelectorAll('.search-category');

  // Открытие модального окна поиска
  if (searchToggle) {
    searchToggle.addEventListener('click', function() {
      searchModal.classList.add('active');
      setTimeout(() => {
        searchInputModal.focus();
      }, 300);
    });
  }

  // Закрытие модального окна
  if (closeSearchModal) {
    closeSearchModal.addEventListener('click', function() {
      searchModal.classList.remove('active');
      searchInputModal.value = '';
      searchResultsModal.innerHTML = '';
    });
  }

  // Закрытие по клику на фон
  if (searchModal) {
    searchModal.addEventListener('click', function(e) {
      if (e.target === searchModal) {
        searchModal.classList.remove('active');
        searchInputModal.value = '';
        searchResultsModal.innerHTML = '';
      }
    });
  }

  // Закрытие по ESC
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && searchModal && searchModal.classList.contains('active')) {
      searchModal.classList.remove('active');
      if (searchInputModal) searchInputModal.value = '';
      if (searchResultsModal) searchResultsModal.innerHTML = '';
    }
  });

  // Поиск при вводе
  if (searchInputModal) {
    searchInputModal.addEventListener('input', function() {
      const searchTerm = this.value.toLowerCase().trim();
      
      if (searchTerm.length === 0) {
        if (searchResultsModal) searchResultsModal.innerHTML = '';
        return;
      }
      
      performSearch(searchTerm);
    });
  }

  // Быстрый поиск по категориям
  if (searchCategories.length > 0) {
    searchCategories.forEach(category => {
      category.addEventListener('click', function() {
        const categoryName = this.dataset.category;
        if (searchInputModal) {
          searchInputModal.value = this.textContent.split(' ')[1] || categoryName;
          searchInputModal.focus();
        }
        performSearch(categoryName);
      });
    });
  }

  // Функция поиска
  function performSearch(term) {
    if (!menuItems || menuItems.length === 0) return;
    
    const matchingItems = [];
    
    menuItems.forEach(item => {
      const itemName = item.querySelector('.menu-item-name')?.textContent?.toLowerCase() || '';
      const itemDesc = item.querySelector('.menu-item-description')?.textContent?.toLowerCase() || '';
      const itemCategory = item.querySelector('.menu-item-category')?.textContent?.toLowerCase() || '';
      
      const matches = itemName.includes(term) || 
                     itemDesc.includes(term) || 
                     itemCategory.includes(term) ||
                     fuzzyMatch(itemName, term) ||
                     fuzzyMatch(itemDesc, term);
      
      if (matches) {
        matchingItems.push(item);
      }
    });
    
    displaySearchResults(matchingItems, term);
  }

  // Нечеткий поиск (fuzzy search)
  function fuzzyMatch(text, pattern) {
    pattern = pattern.toLowerCase();
    text = text.toLowerCase();
    
    let patternIndex = 0;
    for (let textIndex = 0; textIndex < text.length && patternIndex < pattern.length; textIndex++) {
      if (text[textIndex] === pattern[patternIndex]) {
        patternIndex++;
      }
    }
    return patternIndex === pattern.length;
  }

  // Отображение результатов поиска
  function displaySearchResults(items, searchTerm) {
    if (!searchResultsModal) return;
    
    if (items.length === 0) {
      const currentLang = document.documentElement.lang || 'ru';
      const noResultsText = {
        ru: `Ничего не найдено по запросу "${searchTerm}"`,
        en: `Nothing found for "${searchTerm}"`,
        tg: `Барои дархости "${searchTerm}" чизе ёфт нашуд`,
        zh: `没有找到"${searchTerm}"的搜索结果`
      }[currentLang] || `Ничего не найдено по запросу "${searchTerm}"`;
      
      searchResultsModal.innerHTML = `
        <div class="no-results-message">
          <div class="no-results-icon">🔍</div>
          <h3>${noResultsText}</h3>
          <p>Попробуйте другой запрос или выберите категорию ниже</p>
        </div>
      `;
      return;
    }
    
    let html = '<div class="search-results-grid">';
    
    items.slice(0, 20).forEach(item => {
      const name = item.querySelector('.menu-item-name')?.textContent || '';
      const desc = item.querySelector('.menu-item-description')?.textContent || '';
      const price = item.querySelector('.menu-item-price')?.textContent || '';
      const category = item.querySelector('.menu-item-category')?.textContent || '';
      const imgStyle = item.querySelector('.menu-item-img')?.style?.backgroundImage || '';
      const imgUrl = imgStyle.slice(5, -2);
      
      // Подсветка найденного текста
      const highlightedName = highlightText(name, searchTerm);
      const highlightedDesc = highlightText(desc, searchTerm);
      
      html += `
        <div class="search-result-card" data-item-id="${name}">
          <div class="search-result-image" style="background-image: url('${imgUrl}')"></div>
          <div class="search-result-info">
            <div class="search-result-name">${highlightedName}</div>
            <div class="search-result-description">${highlightedDesc}</div>
            <div class="search-result-bottom">
              <span class="search-result-category">${category}</span>
              <span class="search-result-price">${price}</span>
            </div>
          </div>
        </div>
      `;
    });
    
    html += '</div>';
    searchResultsModal.innerHTML = html;
    
    // Добавляем обработчики клика на результаты
    document.querySelectorAll('.search-result-card').forEach(card => {
      card.addEventListener('click', function() {
        const itemName = this.dataset.itemId;
        const menuItem = Array.from(menuItems).find(item => 
          item.querySelector('.menu-item-name')?.textContent === itemName
        );
        
        if (menuItem) {
          // Прокрутка к товару
          menuItem.scrollIntoView({ behavior: 'smooth', block: 'center' });
          
          // Анимация подсветки
          menuItem.style.boxShadow = '0 0 0 3px var(--primary)';
          setTimeout(() => {
            menuItem.style.boxShadow = '';
          }, 2000);
          
          // Закрываем модальное окно поиска
          if (searchModal) searchModal.classList.remove('active');
          if (searchInputModal) searchInputModal.value = '';
          
          // Товар НЕ добавляется в корзину при клике из поиска
          // Только прокрутка и подсветка
        }
      });
    });
  }

  // Подсветка найденного текста
  function highlightText(text, term) {
    if (!term) return text;
    
    const regex = new RegExp(`(${term})`, 'gi');
    return text.replace(regex, '<span class="highlight">$1</span>');
  }

  // Кнопка "Наверх"
  const scrollToTopBtn = document.getElementById("scrollToTop");

  if (scrollToTopBtn) {
    window.addEventListener("scroll", function() {
      if (window.pageYOffset > 300) {
        scrollToTopBtn.style.display = "flex";
      } else {
        scrollToTopBtn.style.display = "none";
      }
    });

    scrollToTopBtn.addEventListener("click", function() {
      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
    });
  }

  // Маска для телефона
  const phoneInput = document.getElementById("phone");
  if (phoneInput) {
    phoneInput.addEventListener("input", function() {
      this.value = this.value.replace(/\D/g, "").slice(0, 9);
    });
  }

  // Открытие корзины по клику на "Заказать онлайн"
  const openCartButtons = document.querySelectorAll(".open-cart");
  openCartButtons.forEach(button => {
    button.addEventListener("click", function(e) {
      e.preventDefault();
      updateCartModal();
      cartModal.style.display = "flex";
      document.body.style.overflow = "hidden";
    });
  });

  // Логика для кнопки "Заказать доставку"
  const orderDeliveryButtons = document.querySelectorAll(".order-delivery");
  orderDeliveryButtons.forEach(button => {
    button.addEventListener("click", function(e) {
      e.preventDefault();
      if (cart.length === 0) {
        const currentLang = document.documentElement.lang || 'ru';
        const warningText = {
          ru: "Ваша корзина пуста. Выберите товар.",
          en: "Your cart is empty. Select a product.",
          tg: "Корзинаи шумо холӣ аст. Маҳсулотро интихоб кунед.",
          zh: "您的购物车是空的。请选择商品。"
        }[currentLang] || "Ваша корзина пуста. Выберите товар.";
        
        showToast(warningText, "warning");
        const menuSection = document.querySelector("#menu");
        if (menuSection) menuSection.scrollIntoView({ behavior: "smooth" });
      } else {
        updateCartModal();
        cartModal.style.display = "flex";
        document.body.style.overflow = "hidden";
      }
    });
  });
  
  // ========== КОМПАКТНЫЙ ЯЗЫКОВОЙ СЕЛЕКТОР ==========
  const compactLanguageBtn = document.getElementById('compactLanguageBtn');
  const compactLanguageDropdown = document.getElementById('compactLanguageDropdown');
  const compactLanguageItems = document.querySelectorAll('.compact-language-item');
  const compactLanguageSelector = document.querySelector('.compact-language-selector');

  if (compactLanguageBtn && compactLanguageDropdown) {
    compactLanguageBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      compactLanguageSelector.classList.toggle('active');
    });
    
    compactLanguageItems.forEach(item => {
      item.addEventListener('click', function() {
        const lang = this.dataset.lang;
        
        compactLanguageItems.forEach(i => i.classList.remove('active'));
        this.classList.add('active');
        
        const flag = this.querySelector('.compact-language-flag').textContent;
        const shortCode = lang.toUpperCase();
        
        const flagSpan = compactLanguageBtn.querySelector('.compact-language-flag');
        const textSpan = compactLanguageBtn.querySelector('span:not(.compact-language-flag)');
        
        if (flagSpan) flagSpan.textContent = flag;
        if (textSpan) textSpan.textContent = shortCode;
        
        compactLanguageSelector.classList.remove('active');
        
        if (window.switchLanguage) {
          window.switchLanguage(lang);
        } else if (window.changeLanguage) {
          window.changeLanguage(lang);
        } else {
          document.documentElement.lang = lang;
          console.log('Язык изменен на:', lang);
          location.reload();
        }
      });
    });
    
    document.addEventListener('click', function(e) {
      if (compactLanguageSelector && !compactLanguageSelector.contains(e.target)) {
        compactLanguageSelector.classList.remove('active');
      }
    });
    
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && compactLanguageSelector) {
        compactLanguageSelector.classList.remove('active');
      }
    });
    
    const savedLang = localStorage.getItem('preferredLanguage') || 'ru';
    const activeItem = Array.from(compactLanguageItems).find(item => item.dataset.lang === savedLang);
    if (activeItem) {
      const flag = activeItem.querySelector('.compact-language-flag').textContent;
      const shortCode = savedLang.toUpperCase();
      const flagSpan = compactLanguageBtn.querySelector('.compact-language-flag');
      const textSpan = compactLanguageBtn.querySelector('span:not(.compact-language-flag)');
      
      if (flagSpan) flagSpan.textContent = flag;
      if (textSpan) textSpan.textContent = shortCode;
      
      compactLanguageItems.forEach(item => item.classList.remove('active'));
      activeItem.classList.add('active');
    }
  }

  // Функция для обработки очень маленьких экранов
  function handleUltraSmallScreens() {
    const isVerySmallScreen = window.innerWidth <= 400;
    
    // Для очень маленьких экранов показываем только флаг в языковом селекторе
    if (window.innerWidth <= 320) {
      const compactLanguageBtnText = compactLanguageBtn?.querySelector('span:not(.compact-language-flag)');
      if (compactLanguageBtnText) {
        compactLanguageBtnText.style.display = 'none';
      }
    } else {
      // Сбрасываем стили для языка на больших экранах
      const compactLanguageBtnText = compactLanguageBtn?.querySelector('span:not(.compact-language-flag)');
      if (compactLanguageBtnText) {
        compactLanguageBtnText.style.display = '';
      }
    }
  }

  // ========== АДАПТИВНЫЕ ТАБЫ МЕНЮ ДЛЯ МАЛЕНЬКИХ ЭКРАНОВ ==========
  
  let touchStartX = 0;
  let touchEndX = 0;
  const menuTabsContainer = document.querySelector('.menu-tabs');
  
  if (menuTabsContainer) {
    menuTabsContainer.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, {passive: true});
    
    menuTabsContainer.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      handleSwipeTabs();
    }, {passive: true});
  }
  
  function handleSwipeTabs() {
    if (window.innerWidth > 768) return;
    
    const threshold = 50;
    const deltaX = touchEndX - touchStartX;
    
    if (Math.abs(deltaX) > threshold) {
      const scrollAmount = deltaX > 0 ? -100 : 100;
      if (menuTabsContainer) {
        menuTabsContainer.scrollBy({
          left: scrollAmount,
          behavior: 'smooth'
        });
      }
    }
  }
  
  // Ленивая загрузка изображений для мобильных
  function lazyLoadImages() {
    if ('IntersectionObserver' in window) {
      const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target;
            if (img.dataset.src) {
              img.style.backgroundImage = `url(${img.dataset.src})`;
              observer.unobserve(img);
            }
          }
        });
      });
      
      document.querySelectorAll('.menu-item-img').forEach(img => {
        const currentBg = img.style.backgroundImage;
        if (currentBg) {
          img.dataset.src = currentBg.slice(5, -2);
          img.style.backgroundImage = 'none';
          img.style.backgroundColor = '#f5f5f5';
          imageObserver.observe(img);
        }
      });
    }
  }
  
  if (window.innerWidth <= 768) {
    setTimeout(lazyLoadImages, 1000);
  }
  
  // Индикатор категории для карточек на мобильных
  function addCategoryIndicators() {
    if (window.innerWidth <= 768) {
      document.querySelectorAll('.menu-item').forEach(item => {
        const category = item.querySelector('.menu-item-category')?.textContent;
        const imgElement = item.querySelector('.menu-item-img');
        if (category && imgElement && !item.querySelector('.menu-item-category-indicator')) {
          const indicator = document.createElement('div');
          indicator.className = 'menu-item-category-indicator';
          indicator.textContent = category;
          imgElement.appendChild(indicator);
        }
      });
    }
  }
  
  setTimeout(addCategoryIndicators, 500);
  
  // Пересчет адаптивных стилей при изменении размера окна
  window.addEventListener('resize', function() {
    handleUltraSmallScreens();
    
    if (window.innerWidth <= 768) {
      lazyLoadImages();
      addCategoryIndicators();
    }
  });
  
  // Дополнительная оптимизация для тач-устройств
  document.addEventListener('touchstart', function() {}, {passive: true});
  
  // Предотвращаем масштабирование при двойном тапе на инпуты
  document.querySelectorAll('input, textarea, select').forEach(el => {
    el.addEventListener('touchstart', function(e) {
      if (e.touches.length > 1) {
        e.preventDefault();
      }
    }, {passive: false});
  });
  
  // Оптимизация для очень маленьких экранов при загрузке
  if (window.innerWidth <= 320) {
    // Скрываем текст в языковом переключателе
    const compactLanguageBtnText = compactLanguageBtn?.querySelector('span:not(.compact-language-flag)');
    if (compactLanguageBtnText) {
      compactLanguageBtnText.style.display = 'none';
    }
  }
  
  // Адаптивное меню для мобильных - добавление индикаторов прокрутки
  function setupMenuTabsScrollIndicators() {
    const tabsContainer = document.querySelector('.menu-tabs');
    if (!tabsContainer) return;
    
    function checkScrollIndicators() {
      if (window.innerWidth <= 768) {
        const hasHorizontalScroll = tabsContainer.scrollWidth > tabsContainer.clientWidth;
        
        if (hasHorizontalScroll) {
          tabsContainer.classList.add('scrollable');
        } else {
          tabsContainer.classList.remove('scrollable');
        }
      } else {
        tabsContainer.classList.remove('scrollable');
      }
    }
    
    checkScrollIndicators();
    window.addEventListener('resize', checkScrollIndicators);
  }
  
  setTimeout(setupMenuTabsScrollIndicators, 1000);
  
  // Загрузка корзины при загрузке страницы
  loadCart();
  
  // Инициализация обработки очень маленьких экранов
  handleUltraSmallScreens();
  
  // Стили для анимации добавления в корзину и подсветки поиска
  const style = document.createElement('style');
  style.textContent = `
    .menu-item-btn.added {
      animation: addToCart 0.3s ease;
    }
    
    @keyframes addToCart {
      0% { transform: scale(1); }
      50% { transform: scale(1.3); background-color: #c0392b; }
      100% { transform: scale(1); }
    }
    
    .menu-item-category-indicator {
      position: absolute;
      top: 10px;
      left: 10px;
      background: rgba(157, 46, 51, 0.9);
      color: white;
      padding: 4px 8px;
      border-radius: 12px;
      font-size: 10px;
      font-weight: 600;
      z-index: 2;
    }
    
    .highlight {
      background-color: rgba(157, 46, 51, 0.3);
      padding: 2px 4px;
      border-radius: 3px;
      font-weight: 600;
    }
    
    .no-results-message {
      text-align: center;
      padding: 50px 20px;
      color: var(--light-gray);
    }
    
    .no-results-icon {
      font-size: 3rem;
      margin-bottom: 20px;
      opacity: 0.5;
    }
    
    .no-results-message h3 {
      margin-bottom: 10px;
      color: var(--white);
    }
    
    .no-results-message p {
      color: var(--medium-gray);
    }
    
    @media (max-width: 480px) {
      .menu-tabs.scrollable::after {
        content: '';
        position: absolute;
        right: 0;
        top: 0;
        height: 100%;
        width: 20px;
        background: linear-gradient(to right, transparent, var(--off-white));
        pointer-events: none;
      }
      
      .menu-tabs.scrollable::before {
        content: '';
        position: absolute;
        left: 0;
        top: 0;
        height: 100%;
        width: 20px;
        background: linear-gradient(to left, transparent, var(--off-white));
        pointer-events: none;
        z-index: 1;
      }
    }
    
    /* Скрываем категории в карточках меню */
    .menu-item-category {
      display: none !important;
    }
  `;
  document.head.appendChild(style);
});