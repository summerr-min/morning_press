/*
   MORNING PRESS 스크립트
   0. 공통 값과 도구            4. 장바구니 알림 · 주문 팝업
   1. 포트폴리오 탭             5. 레시피 탭 · FAQ
   2. 상품 사진 갤러리          6. 색상값 복사 · 안전영역 표시
   3. 옵션 · 수량 · 총액 계산   7. 실행
   */

/*
   0. 공통 값과 도구
   */

// 배송 정책 (바꿀 때는 HTML 안내 문구도 함께 수정)
const FREE_SHIPPING_PRICE = 30000;
const SHIPPING_FEE = 3000;

// 수량 범위
const MIN_QUANTITY = 1;
const MAX_QUANTITY = 10;

// 현재 주문 내용
const order = {
  name: "",
  quantity: 1,
  productPrice: 0,
  shippingFee: 0,
  totalPrice: 0
};

// 숫자를 금액 글자로 바꾸기 (36000 → "36,000원")
function toWon(number) {
  return number.toLocaleString("ko-KR") + "원";
}

// 탭 공통 기능 (포트폴리오 탭, 레시피 탭)
function connectTabs(tabs) {
  tabs.forEach(function (tab, index) {

    // 클릭: 누른 탭의 패널만 표시
    tab.addEventListener("click", function () {
      tabs.forEach(function (item) {
        const panel = document.getElementById(item.getAttribute("aria-controls"));

        if (item === tab) {
          item.setAttribute("aria-selected", "true");
          item.tabIndex = 0;
          panel.hidden = false;
        } else {
          item.setAttribute("aria-selected", "false");
          item.tabIndex = -1;
          panel.hidden = true;
        }
      });
    });

    // 키보드: 좌우 화살표로 옆 탭 이동
    tab.addEventListener("keydown", function (event) {
      let nextIndex = index;

      if (event.key === "ArrowRight") {
        nextIndex = index + 1;
      } else if (event.key === "ArrowLeft") {
        nextIndex = index - 1;
      } else {
        return;
      }

      // 양 끝에서는 반대쪽 끝으로 이동
      if (nextIndex === tabs.length) {
        nextIndex = 0;
      }
      if (nextIndex === -1) {
        nextIndex = tabs.length - 1;
      }

      event.preventDefault();
      tabs[nextIndex].click();
      tabs[nextIndex].focus();
    });
  });
}

/*
   1. 포트폴리오 탭 (화면 맨 위)
   */
function initPortfolioTabs() {
  const tabs = document.querySelectorAll(".portfolio-tab");
  const mobileCta = document.querySelector("#mobile-cta");

  connectTabs(tabs);

  // 탭이 바뀔 때 추가로 할 일
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {

      // 하단 구매 바는 상품 상세에서만 표시
      if (tab.id === "tab-product") {
        mobileCta.classList.remove("is-hidden");
      } else {
        mobileCta.classList.add("is-hidden");
      }

      // 새 화면은 맨 위부터 표시
      window.scrollTo({ top: 0, behavior: "instant" });
    });
  });

  // 주소로 탭 바로 열기 (index.html#panel-bi, index.html#panel-ads)
  if (location.hash === "#panel-bi") {
    document.querySelector("#tab-bi").click();
  }
  if (location.hash === "#panel-ads") {
    document.querySelector("#tab-ads").click();
  }
}

/*
   2. 상품 사진 갤러리
   */
function initProductGallery() {
  const mainImage = document.querySelector("#gallery-main");
  const thumbs = document.querySelectorAll(".thumb");

  thumbs.forEach(function (thumb) {
    thumb.addEventListener("click", function () {

      // 큰 사진 교체
      mainImage.src = thumb.dataset.src;
      mainImage.alt = thumb.dataset.alt;

      // 선택 표시 이동
      thumbs.forEach(function (item) {
        item.classList.remove("is-active");
        item.setAttribute("aria-pressed", "false");
      });
      thumb.classList.add("is-active");
      thumb.setAttribute("aria-pressed", "true");
    });
  });
}

/*
   3. 옵션 · 수량 · 총액 계산
   */
function initOptionCalculator() {
  const options = document.querySelectorAll('input[name="set"]');
  const minusButton = document.querySelector("#qty-minus");
  const plusButton = document.querySelector("#qty-plus");
  const quantityInput = document.querySelector("#qty-value");

  function updatePrice() {
    const selected = document.querySelector('input[name="set"]:checked');

    const price = Number(selected.dataset.price);

    // 상품금액
    order.name = selected.dataset.name;
    order.productPrice = price * order.quantity;

    // 배송비와 안내 문구
    let message = "";
    if (order.productPrice >= FREE_SHIPPING_PRICE) {
      order.shippingFee = 0;
      message = "무료배송 혜택이 적용되었습니다";
    } else {
      order.shippingFee = SHIPPING_FEE;
      message = toWon(FREE_SHIPPING_PRICE - order.productPrice) + " 더 담으면 무료배송";
    }

    // 총액
    order.totalPrice = order.productPrice + order.shippingFee;

    // 화면에 표시
    quantityInput.value = order.quantity;
    document.querySelector("#sum-product").textContent = toWon(order.productPrice);
    document.querySelector("#sum-shipping").textContent = toWon(order.shippingFee);
    document.querySelector("#sum-total").textContent = toWon(order.totalPrice);
    document.querySelector("#shipping-message").textContent = message;
    document.querySelector("#mobile-total").textContent = toWon(order.totalPrice);

    // 최소·최대 수량에서는 버튼 잠그기
    minusButton.disabled = (order.quantity === MIN_QUANTITY);
    plusButton.disabled = (order.quantity === MAX_QUANTITY);
  }

  // 구성 선택
  options.forEach(function (option) {
    option.addEventListener("change", updatePrice);
  });

  // 수량 줄이기
  minusButton.addEventListener("click", function () {
    if (order.quantity > MIN_QUANTITY) {
      order.quantity = order.quantity - 1;
      updatePrice();
    }
  });

  // 수량 늘리기
  plusButton.addEventListener("click", function () {
    if (order.quantity < MAX_QUANTITY) {
      order.quantity = order.quantity + 1;
      updatePrice();
    }
  });

  // 첫 화면 금액 계산
  updatePrice();
}

/*
   4. 장바구니 알림 · 주문 팝업
   */
function initPurchaseActions() {
  const toast = document.querySelector("#toast");
  const cartCount = document.querySelector("#cart-count");
  const modal = document.querySelector("#order-modal");

  let count = 0;           // 장바구니에 담긴 개수
  let toastTimer = null;   // 알림을 숨기는 예약
  let openedButton = null; // 팝업을 연 버튼

  // 알림을 2.5초 동안 표시
  function showToast(message) {
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add("is-visible");
    toastTimer = setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2500);
  }

  // 장바구니 담기
  document.querySelector("#add-cart").addEventListener("click", function () {
    count = count + order.quantity;
    cartCount.textContent = count;
    showToast("장바구니에 상품이 담겼습니다.");
  });

  // 헤더의 장바구니 버튼
  document.querySelector("#cart-button").addEventListener("click", function () {
    if (count === 0) {
      showToast("장바구니가 비어 있습니다.");
    } else {
      showToast("장바구니에 " + count + "개가 담겨 있습니다.");
    }
  });

  // 바로 구매: 주문 내용을 채우고 팝업 열기
  document.querySelectorAll(".js-buy-now").forEach(function (button) {
    button.addEventListener("click", function () {
      document.querySelector("#modal-option").textContent = order.name;
      document.querySelector("#modal-qty").textContent = order.quantity + "개";
      document.querySelector("#modal-product").textContent = toWon(order.productPrice);
      document.querySelector("#modal-shipping").textContent = toWon(order.shippingFee);
      document.querySelector("#modal-total").textContent = toWon(order.totalPrice);

      openedButton = button;
      modal.showModal();
    });
  });

  // 확인 버튼으로 닫기
  document.querySelector("#modal-close").addEventListener("click", function () {
    modal.close();
  });

  // 바깥의 어두운 부분을 눌러 닫기
  modal.addEventListener("click", function (event) {
    if (event.target === modal) {
      modal.close();
    }
  });

  // 닫힌 뒤 처음 눌렀던 버튼으로 돌아가기
  modal.addEventListener("close", function () {
    openedButton.focus();
  });
}

/*
   5. 레시피 탭 · FAQ
   */
function initRecipeTabs() {
  connectTabs(document.querySelectorAll(".recipe-tab"));
}

function initFaqAccordion() {
  document.querySelectorAll(".faq-question").forEach(function (question) {
    question.addEventListener("click", function () {
      const answer = document.getElementById(question.getAttribute("aria-controls"));

      if (question.getAttribute("aria-expanded") === "true") {
        question.setAttribute("aria-expanded", "false");
        answer.hidden = true;
      } else {
        question.setAttribute("aria-expanded", "true");
        answer.hidden = false;
      }
    });
  });
}

/*
   6. 색상값 복사 · 안전영역 표시
   */
function initBiColorCopy() {
  const status = document.querySelector("#copy-status");

  document.querySelectorAll(".swatch").forEach(function (swatch) {
    const text = swatch.querySelector(".swatch-text");
    const hex = swatch.dataset.hex;

    // 결과를 1.5초 동안 보여 주고 원래 글자로 복구
    function showResult(message) {
      text.textContent = message;
      status.textContent = hex + " " + message;
      setTimeout(function () {
        text.textContent = hex + " 복사";
        status.textContent = "";
      }, 1500);
    }

    swatch.addEventListener("click", function () {
      // 복사 기능이 없는 브라우저
      if (!navigator.clipboard) {
        showResult("직접 복사해 주세요");
        return;
      }

      // 클립보드에 복사
      navigator.clipboard.writeText(hex).then(function () {
        showResult("복사 완료!");
      }).catch(function () {
        showResult("직접 복사해 주세요");
      });
    });
  });
}

function initSafeZoneToggle() {
  const toggle = document.querySelector("#safe-zone-toggle");
  const guide = document.querySelector("#safe-zone-guide");

  toggle.addEventListener("change", function () {
    if (toggle.checked) {
      guide.hidden = false;
    } else {
      guide.hidden = true;
    }
  });
}

/*
   7. 실행
   */
initPortfolioTabs();
initProductGallery();
initOptionCalculator();
initPurchaseActions();
initRecipeTabs();
initFaqAccordion();
initBiColorCopy();
initSafeZoneToggle();
