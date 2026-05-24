document.addEventListener("DOMContentLoaded", function(){
    showTable('build', buildings);
    
    document.getElementById("toggleTable").addEventListener('click', function(){
        const table = d3.select("#build");
        const btn = d3.select("#toggleTable");
        
        if (btn.text() === "Показать таблицу") {
            showTable('build', buildings);
            btn.text("Скрыть таблицу");
        } else {
            table.selectAll("tr").remove();
            btn.text("Показать таблицу");
        }
    });

    document.getElementById("buildGraph").addEventListener('click', function(){
        const errorMsg = document.getElementById("errorMsg");
        errorMsg.textContent = "";
        
        const keyX = document.querySelector('input[name="axisX"]:checked').value;
        
        const checkboxes = document.querySelectorAll('input[name="axisY"]:checked');
        const showValues = Array.from(checkboxes).map(cb => cb.value);
        
        if (showValues.length === 0) {
            errorMsg.textContent = "Ошибка: выберите хотя бы одно значение по оси OY";
            d3.select("#graph").selectAll("*").remove();
            return;
        }
        
        const chartType = document.querySelector('select[name="chartType"]').value;
        errorMsg.textContent = "";

        drawGraph(buildings, {
            keyX: keyX,
            showValues: showValues,
            chartType: chartType
        });
    });
    
    drawGraph(buildings, {
        keyX: "Страна",
        showValues: ["max"],
        chartType: "dot"
    });

    d3.select("#axisX").on('click', function() {
        d3.select("#errorMsg").text("");
        drawGraph(buildings, {
            keyX: "Страна",
            showValues: ["max"],
            chartType: "dot"
        });
    });

    d3.select("#axisY").on('click', function() {
        d3.select("#errorMsg").text("");
        drawGraph(buildings, {
            keyX: "Страна",
            showValues: ["max"],
            chartType: "dot"
        });
    });
});