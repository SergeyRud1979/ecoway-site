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

// Дублирование направлений для бесшовной анимации
const activityTrack = document.querySelector(".activity-track");

if (activityTrack) {
    const originalItems = Array.from(activityTrack.children);

    originalItems.forEach(item => {
        const clone = item.cloneNode(true);
        clone.setAttribute("aria-hidden", "true");
        activityTrack.appendChild(clone);
    });
}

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
    padding: [20, 20]
});

// Запоминаем исходный масштаб
const initialZoom = map.getZoom();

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

