import polylabel from "https://cdn.jsdelivr.net/npm/polylabel@2.0.1/+esm";
// =========================================
// ТОО ЭКОВЕЙ — ИНТЕРАКТИВНОСТЬ САЙТА
// =========================================

// Мобильное меню
const menuToggle = document.getElementById("menuToggle");
const navigation = document.getElementById("navigation");

menuToggle.addEventListener("click", () => {
    navigation.classList.toggle("open");
});

// Закрытие меню после выбора раздела
navigation.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
        navigation.classList.remove("open");
    });
});
// Дублирование элементов для бесшовного движения каждой полосы
const activityTracks = document.querySelectorAll(
    ".activity-track-services"
);

activityTracks.forEach(track => {

    // Запоминаем исходные элементы полосы
    const originalItems = Array.from(track.children);

    if (!originalItems.length) return;

    // Измеряем ширину исходного набора
    const originalWidth = track.scrollWidth;

    // Сохраняем расстояние одного полного цикла
    track.style.setProperty(
        "--activity-loop-distance",
        originalWidth + "px"
    );

    // Добавляем копии, пока полоса не заполнит пространство
    while (track.scrollWidth < track.parentElement.clientWidth * 2) {

        originalItems.forEach(item => {
            const clone = item.cloneNode(true);
            clone.setAttribute("aria-hidden", "true");
            track.appendChild(clone);
        });
    }
});

// Подготавливаем верхнюю полосу к бесшовному циклу.
const mainActivityTrack = document.querySelector(".activity-track-main");

function prepareMainActivityLoop() {
    if (!mainActivityTrack) return;

    mainActivityTrack.querySelectorAll("[data-activity-clone]").forEach(clone => {
        clone.remove();
    });

    const originalItems = Array.from(mainActivityTrack.children);
    if (!originalItems.length) return;

    const firstItem = originalItems[0];
    const lastItem = originalItems[originalItems.length - 1];
    const originalWidth = lastItem.offsetLeft + lastItem.offsetWidth - firstItem.offsetLeft;
    const viewportWidth = mainActivityTrack.parentElement.clientWidth;

    mainActivityTrack.style.setProperty(
        "--activity-loop-distance",
        originalWidth + "px"
    );

    let trackWidth = originalWidth;
    while (trackWidth < originalWidth + viewportWidth) {
        originalItems.forEach(item => {
            const clone = item.cloneNode(true);
            clone.setAttribute("aria-hidden", "true");
            clone.setAttribute("data-activity-clone", "true");
            mainActivityTrack.appendChild(clone);
        });
        trackWidth = mainActivityTrack.scrollWidth;
    }
}

prepareMainActivityLoop();
window.addEventListener("resize", prepareMainActivityLoop);

// Подсветка активного пункта навигации
const navigationLinks = document.querySelectorAll(".navigation a");

navigationLinks.forEach(link => {
    link.addEventListener("click", () => {
        navigationLinks.forEach(item => {
            item.classList.remove("active");
        });

        link.classList.add("active");
    });
});

// =============================================
// ИНТЕРАКТИВНАЯ КАРТА КАЗАХСТАНА — ЭКОВЕЙ
// =============================================

// Проверяем наличие контейнера карты
const mapElement = document.getElementById("kazakhstan-map");

if (mapElement && typeof L !== "undefined") {

  // Создаём интерактивную карту Казахстана
const map = L.map("kazakhstan-map", {
    zoomControl: true,
    scrollWheelZoom: "center"
 });
map.scrollWheelZoom.disable();

// Задержка включения масштабирования колёсиком мыши
let wheelZoomTimer;

mapElement.addEventListener("mouseenter", function () {
    wheelZoomTimer = setTimeout(function () {
        map.scrollWheelZoom.enable();
    }, 500);
});

mapElement.addEventListener("mouseleave", function () {
    clearTimeout(wheelZoomTimer);
    map.scrollWheelZoom.disable();
});

    // Стиль административных областей


const regionStyle = {
    color: "#FFFFFF",
    weight: 1.5,
    opacity: 1,
    fill: true,
    fillColor: "#00AFCA",
    fillOpacity: 1
};



   // Подсветка области при наведении мыши
function highlightRegion(event) {
    const layer = event.target;

    layer.setStyle({
        fillColor: "#8FC77E",
        fillOpacity: 0.95
    });
}

    // Возвращаем исходный стиль
    function resetRegion(event) {
        regionsLayer.resetStyle(event.target);
    }
// Назначаем взаимодействие областям
function onEachRegion(feature, layer) {

    layer.on({
        mouseover: highlightRegion,
        mouseout: resetRegion
    });

    // Получаем название области из атрибутов GeoJSON
    const properties = feature.properties || {};
    const regionName = properties.Name || "Область Казахстана";

    layer.bindTooltip(regionName, {
        sticky: true,
        direction: "top"
    });

    /// Переход на отдельную страницу города или области
layer.on("click", function () {

    if (regionName.startsWith("Город")) {

        // Для городов открываем страницу города
        const cityUrl = "pages/city.html?name=" +
            encodeURIComponent(regionName);

        window.location.href = cityUrl;

    } else {

        // Для областей открываем страницу области
        const regionUrl = "pages/region.html?name=" +
            encodeURIComponent(regionName);

        window.location.href = regionUrl;
    }
});
}


    // Загружаем административные границы
    let regionsLayer;

    fetch("data/kazakhstan_regions.geojson")
        .then(response => {
            if (!response.ok) {
                throw new Error("Не удалось загрузить границы областей");
            }
            return response.json();
        })
        .then(data => {

            regionsLayer = L.geoJSON(data, {
                style: regionStyle,
                onEachFeature: onEachRegion
            }).addTo(map);



// Создаём слой маркеров выполненных работ
const workMarkers = L.layerGroup().addTo(map);

// Порог масштаба, при котором появляются числа работ
const markersZoomLevel = 6;

// Отдельный слой маркеров городов
const cityMarkers = L.layerGroup();

// Перебираем все области Казахстана
regionsLayer.eachLayer(function (layer) {

    const properties = layer.feature.properties || {};

    // Получаем название области
    // Получаем название области или города
const regionName = properties.Name || "Область Казахстана";

    // Получаем количество выполненных работ
    const workCount = Number(properties.Work);

    // Пропускаем города и объекты без числового значения
    if (
        !regionName ||

        !Number.isFinite(workCount)
    ) {
        return;
    }
/*
 /// Вычисляем геометрический центр области
let point = turf.centerOfMass(layer.feature);
*/
    // Находим оптимальную точку внутри области
const geometry = layer.feature.geometry;

let bestPoint = null;
let largestArea = -1;

// Обрабатываем Polygon и MultiPolygon
const polygons = geometry.type === "Polygon"
    ? [geometry.coordinates]
    : geometry.coordinates;

polygons.forEach(coordinates => {
    const polygonFeature = turf.polygon(coordinates);
    const area = turf.area(polygonFeature);

    // Для маркера выбираем крупнейшую часть области
    if (area > largestArea) {
        largestArea = area;

        if (typeof polylabel === "function") {
            bestPoint = polylabel(coordinates, 0.0005);
        }
    }
});

// Если Polylabel недоступен, используем прежний способ
if (!bestPoint) {
    const point = turf.pointOnFeature(layer.feature);
    bestPoint = point.geometry.coordinates;
}

// Координаты для Leaflet: широта, долгота
const center = L.latLng(bestPoint[1], bestPoint[0]);
/*
// Проверяем, находится ли центр внутри полигона
if (!turf.booleanPointInPolygon(point, layer.feature)) {
    // Если центр снаружи, выбираем внутреннюю точку
    point = turf.pointOnFeature(layer.feature);
}

// Преобразуем координаты для Leaflet
const center = L.latLng(
    point.geometry.coordinates[1],
    point.geometry.coordinates[0]
);
*/
    // Размер маркера зависит от количества работ
    const markerSize = Math.max(
        26,
        Math.min(44, 26 + workCount * 0.3)
    );

    // Создаём круглый маркер
    const marker = L.marker(center, {
        icon: L.divIcon({
            className: "work-marker",
            html: `<div style="
                width: ${markerSize}px;
                height: ${markerSize}px;
                border-radius: 50%;
                background: #176B45;
                border: 2px solid white;
                color: white;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 9px;
                font-weight: bold;
                box-shadow: 0 2px 5px rgba(0,0,0,0.2);
            ">${workCount}</div>`,
            iconSize: [markerSize, markerSize],
            iconAnchor: [markerSize / 2, markerSize / 2]
        }),
        interactive: true
    });
// Переход на отдельную страницу города
if (regionName.startsWith("Город")) {
    marker.on("click", function () {
        const cityUrl = "pages/city.html?name=" +
            encodeURIComponent(regionName);

        window.location.href = cityUrl;
    });
}
    // Показываем название области при наведении
    marker.bindTooltip(
        `${regionName}: ${workCount} работ`,
        { direction: "top" }
    );

    // Добавляем маркер на карту
 // Размещаем маркеры в отдельных слоях
if (regionName.startsWith("Город")) {
    marker.addTo(cityMarkers);
} else {
    marker.addTo(workMarkers);
}
}); // Завершаем перебор областей Казахстана

            // Центрируем Казахстан и сохраняем исходные границы карты
const kazakhstanBounds = regionsLayer.getBounds();

map.fitBounds(kazakhstanBounds, {
    padding: [0, 0]
});

// Запоминаем исходный масштаб
const initialZoom = map.getZoom();

// Флаг как географически привязанный SVG overlay: координаты каждый раз
// проецируются самой картой, поэтому маска следует за zoom/pan/resize.
const mapStage = document.getElementById("geography-map-stage");
const flagScreen = mapStage?.querySelector(".geography-flag-screen");
let flagPinned = false;
const setFlagOpen = open => {
    mapStage?.classList.toggle("is-open", open);
    if (open) {
        requestAnimationFrame(() => map.invalidateSize({ pan: false }));
        window.setTimeout(() => map.invalidateSize({ pan: false }), 1850);
    }
};
mapStage?.addEventListener("mouseenter", () => {
    if (!flagPinned) setFlagOpen(true);
});
mapStage?.addEventListener("mouseleave", () => {
    if (!flagPinned) setFlagOpen(false);
});
flagScreen?.addEventListener("click", () => {
    if (matchMedia("(hover: none)").matches) {
        flagPinned = !flagPinned;
        setFlagOpen(flagPinned);
    }
});

// Ограничиваем перемещение пределами Казахстана
map.setMaxBounds(kazakhstanBounds.pad(0.15));
map.options.maxBoundsViscosity = 1.0;
// Запрещаем перемещение карты в исходном масштабе
map.dragging.disable();

    // Не разрешаем уменьшать карту ниже исходного масштаба
    map.setMinZoom(initialZoom);

    // Управление перемещением и центрированием карты
   // Показываем маркеры городов только при увеличении
// Отслеживаем изменение масштаба карты
map.on("zoomend", function () {
    const mapTitle = document.getElementById("map-title");

if (mapTitle) {
    mapTitle.style.opacity = map.getZoom() >= 6 ? "0" : "1";
}
    if (map.getZoom() >= markersZoomLevel) {
    if (!map.hasLayer(cityMarkers)) {
        cityMarkers.addTo(map);
    }
} else {
    if (map.hasLayer(cityMarkers)) {
        map.removeLayer(cityMarkers);
    }
}
        if (map.getZoom() > initialZoom) {

            // При увеличении разрешаем перемещение
            map.dragging.enable();

        } else {

            // При исходном масштабе запрещаем перемещение
            map.dragging.disable();

            // Плавно возвращаем Казахстан в центр
            map.panTo(kazakhstanBounds.getCenter(), {
                animate: true,
                duration: 0.5
            });
        }
    });

            // Загружаем внешний контур Казахстана
            return fetch("data/kazakhstan_border.geojson");
        })
        .then(response => {
            if (!response.ok) {
                throw new Error("Не удалось загрузить внешний контур Казахстана");
            }
            return response.json();
        })
        .then(data => {


// Внешняя государственная граница Казахстана
const borderLayer = L.geoJSON(data, {
    style: function () {
        return {
            color: "#E53935",
            weight: 3,
            opacity: 1,
            fill: false,
            lineCap: "round",
            lineJoin: "round",
            smoothFactor: 0
        };
    },
    interactive: false
}).addTo(map);

// Выводим государственную границу поверх областей
borderLayer.bringToFront();


            console.log("Карта Казахстана успешно загружена!");
        })
           .catch(error => {
           console.error("Ошибка загрузки карты:", error);
           mapElement.innerHTML =
               "Не удалось загрузить карту. Проверьте GeoJSON-файлы.";
       });
}


// ==================================================
// ВЫБОР НАПРАВЛЕНИЯ И ЦЕНТРИРОВАНИЕ ОБЕИХ ПОЛОС
// ==================================================

document.addEventListener("DOMContentLoaded", function () {

    const mainTrack = document.querySelector(".activity-track-main");
    const servicesTrack = document.querySelector(".activity-track-services");

    if (!mainTrack || !servicesTrack) return;

// Перетаскивание верхней полосы и карточек выбранного направления
let suppressActivityClick = false;

// Перетаскивание верхней полосы
let mainDragging = false;
let mainStartX = 0;
let mainStartOffset = 0;
let mainWasDragged = false;

function getMainLoopWidth() {
    return parseFloat(mainTrack.style.getPropertyValue("--activity-loop-distance")) || 1;
}

function normalizeMainOffset(offset) {
    const loopWidth = getMainLoopWidth();
    return ((offset % loopWidth) + loopWidth) % loopWidth - loopWidth;
}

function getMainOffset() {
    const transform = getComputedStyle(mainTrack).transform;
    return transform === "none" ? 0 : new DOMMatrix(transform).m41;
}

function freezeMainTrack(offset) {
    const normalizedOffset = normalizeMainOffset(offset);
    mainTrack.style.animationName = "none";
    mainTrack.style.animationPlayState = "paused";
    mainTrack.style.transform = "translateX(" + normalizedOffset + "px)";
}

mainTrack.style.cursor = "grab";

mainTrack.addEventListener("pointerdown", function (e) {
    if (e.button !== 0) return;

    mainDragging = true;
    mainWasDragged = false;

    mainStartX = e.clientX;
    mainStartOffset = getMainOffset();

    mainTrack.style.transition = "none";
    mainTrack.style.animationName = "none";
    mainTrack.style.animationPlayState = "paused";
    mainTrack.style.transform = "translateX(" + mainStartOffset + "px)";

    // При движении верхней полосы нижняя замирает
    servicesTrack.style.animationPlayState = "paused";

    mainTrack.style.cursor = "grabbing";
});

document.addEventListener("pointermove", function (e) {
    if (!mainDragging) return;

    const distance = e.clientX - mainStartX;

    if (Math.abs(distance) > 4) {
        mainWasDragged = true;
    }

    const offset = normalizeMainOffset(mainStartOffset + distance);
    mainTrack.style.transform = "translateX(" + offset + "px)";
});

document.addEventListener("pointerup", function () {
    if (!mainDragging) return;

    mainDragging = false;
    mainTrack.style.cursor = "grab";

    const currentOffset = getMainOffset();
    mainTrack.style.transition = "";
    freezeMainTrack(currentOffset);
    servicesTrack.style.animationPlayState = "";

    if (mainWasDragged) {
        suppressActivityClick = true;

        setTimeout(() => {
            suppressActivityClick = false;
        }, 200);
    }

    mainWasDragged = false;
});

// Перетаскивание карточек только внутри выбранного блока
let serviceDragging = false;
let serviceStartX = 0;
let serviceStartTranslate = 0;
let activeServiceList = null;
let serviceWasDragged = false;

servicesTrack.addEventListener("pointerdown", function (e) {

    // Находим выбранное направление
    const selectedGroup = servicesTrack.querySelector(
        ".activity-service-group.is-selected"
    );

    if (!selectedGroup) return;

    // Проверяем, нажали ли именно на список работ
    const serviceList = e.target.closest(".activity-service-list");

    if (!serviceList || !selectedGroup.contains(serviceList)) return;

    if (e.button !== 0) return;

    serviceDragging = true;
    serviceWasDragged = false;

    activeServiceList = serviceList;
    serviceStartX = e.clientX;

    // Получаем фактическое положение карточек
    const currentTransform = getComputedStyle(serviceList).transform;

    serviceStartTranslate = currentTransform === "none"
        ? 0
        : new DOMMatrix(currentTransform).m41;

    // Останавливаем автоматическую прокрутку карточек
    serviceList.style.transition = "none";
    serviceList.style.transform =
        "translateX(" + serviceStartTranslate + "px)";

    serviceList.style.cursor = "grabbing";

    e.preventDefault();
});

document.addEventListener("pointermove", function (e) {
    if (!serviceDragging || !activeServiceList) return;

    const distance = e.clientX - serviceStartX;

    if (Math.abs(distance) > 4) {
        serviceWasDragged = true;
    }

    const parentWidth = activeServiceList.parentElement.clientWidth;
    const listWidth = activeServiceList.scrollWidth;

    // Не даём карточкам уйти за пределы видимой области
    const minTranslate = Math.min(0, parentWidth - listWidth);

    let newTranslate = serviceStartTranslate + distance;

    newTranslate = Math.max(
        minTranslate,
        Math.min(0, newTranslate)
    );

    activeServiceList.style.transform =
        "translateX(" + newTranslate + "px)";
});

document.addEventListener("pointerup", function () {
    if (!serviceDragging) return;

    serviceDragging = false;

    if (activeServiceList) {
        activeServiceList.style.cursor = "grab";
    }

    activeServiceList = null;

    if (serviceWasDragged) {
        suppressActivityClick = true;

        setTimeout(() => {
            suppressActivityClick = false;
        }, 200);
    }

    serviceWasDragged = false;
});

document.addEventListener("pointercancel", function () {
    serviceDragging = false;

    if (mainDragging) {
        const currentMainOffset = getMainOffset();
        mainDragging = false;
        mainTrack.style.cursor = "grab";
        mainTrack.style.transition = "";
        freezeMainTrack(currentMainOffset);
    }

    servicesTrack.style.animationPlayState = "";

    if (activeServiceList) {
        activeServiceList.style.cursor = "grab";
    }

    activeServiceList = null;
});

    const mainItems = mainTrack.querySelectorAll(
        ".activity-item[data-group]"
    );

    const serviceGroups = servicesTrack.querySelectorAll(
        ".activity-service-group[data-group]"
    );

    let resumeTimer;
    let selectionToken = 0;

    // Центрируем выбранный элемент относительно окна
    function centerElement(track, element) {

        const trackWidth = track.parentElement.clientWidth;
        const elementRect = element.getBoundingClientRect();

        const elementCenter = elementRect.left + elementRect.width / 2;
        const windowCenter = track.parentElement.getBoundingClientRect().left
            + trackWidth / 2;

        return windowCenter - elementCenter;
    }

    // Обработка нажатия на направление
    mainItems.forEach(function (item) {

        item.addEventListener("click", function () {
            if (suppressActivityClick) return;

            const groupName = item.dataset.group;

            const selectedGroup = servicesTrack.querySelector(
                '.activity-service-group[data-group="' + groupName + '"]'
            );

            if (!selectedGroup) return;

            selectionToken++;
            const currentToken = selectionToken;

            clearTimeout(resumeTimer);

            // Останавливаем движение обеих полос
            mainTrack.style.animationPlayState = "paused";
            servicesTrack.style.animationPlayState = "paused";

            // Убираем предыдущее выделение
            mainItems.forEach(function (element) {
                element.classList.remove("is-selected");
            });

            serviceGroups.forEach(function (group) {
                group.classList.remove("is-selected");
            });

            // Выделяем выбранное направление и список работ
            item.classList.add("is-selected");
            selectedGroup.classList.add("is-selected");

            // Временно отключаем переход и сбрасываем старые смещения
            mainTrack.style.transition = "none";
            servicesTrack.style.transition = "none";

            mainTrack.style.animationName = "none";
            mainTrack.style.transform = "translateX(0px)";
            servicesTrack.style.translate = "0px 0px";

            // Обновляем расположение элементов после сброса смещения
            mainTrack.getBoundingClientRect();
            servicesTrack.getBoundingClientRect();

            requestAnimationFrame(function () {

                if (currentToken !== selectionToken) return;

                // Рассчитываем центрирование обеих полос
                const mainOffset = centerElement(mainTrack, item);
                const servicesOffset = centerElement(
                    servicesTrack,
                    selectedGroup
                );
// Проверяем, помещается ли список работ в видимую область
const selectedList = selectedGroup.querySelector(".activity-service-list");

let listOverflow = 0;

if (selectedList) {
    listOverflow = Math.max(0, selectedList.scrollWidth - selectedList.parentElement.clientWidth);
}
// Центрируем короткий список, длинный оставляем с прокруткой
if (selectedList) {
    if (listOverflow > 0) {
        selectedList.style.width = "max-content";
        selectedList.style.minWidth = "max-content";
        selectedList.style.justifyContent = "flex-start";
    } else {
        selectedList.style.width = "100%";
        selectedList.style.minWidth = "100%";
        selectedList.style.justifyContent = "center";
    }
}
// Если список длиннее видимой области — плавно прокручиваем его
if (selectedList && listOverflow > 0) {
    selectedList.style.transition = "none";
    selectedList.style.transform = "translateX(0px)";

    selectedList.getBoundingClientRect();

    selectedList.style.transition = "transform 5s linear";
    selectedList.style.transform = "translateX(-" + listOverflow + "px)";
}
                // Возвращаем плавное перемещение
                mainTrack.style.transition = "translate 0.8s ease";
                servicesTrack.style.transition = "translate 0.8s ease";

                // Центрируем выбранные элементы
                freezeMainTrack(mainOffset);
                servicesTrack.style.translate = servicesOffset + "px 0px";

                // Через 3 секунды снимаем выделение
                resumeTimer = setTimeout(function () {

                    if (currentToken !== selectionToken) return;

                    item.classList.remove("is-selected");
                    selectedGroup.classList.remove("is-selected");

                    // Возвращаем полосы в исходное положение
                    mainTrack.style.transform = "translateX(0px)";
                    servicesTrack.style.translate = "0px 0px";

                    // Возобновляем движение
                    mainTrack.style.animationName = "";
                    mainTrack.style.animationPlayState = "";
                    servicesTrack.style.animationPlayState = "";

                }, 5000);

            });

        });

    });

});


