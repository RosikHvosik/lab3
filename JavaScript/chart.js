function createArrGraph(data, key) {
    const groupObj = d3.group(data, d => d[key]);
    let arrGraph = [];
    for(let entry of groupObj) {
        let minMax = d3.extent(entry[1].map(d => d['Высота']));
        arrGraph.push({labelX: entry[0], values: minMax});
    }
    return arrGraph;
}

function drawGraph(data, settings) {
    let arrGraph = createArrGraph(data, settings.keyX);

    if (settings.keyX === "Год") {
        arrGraph.sort((a, b) => a.labelX - b.labelX);
    }

    let svg = d3.select("#graph");
    svg.selectAll('*').remove();

    const attr_area = {
        width: parseFloat(svg.style('width')),
        height: parseFloat(svg.style('height')),
        marginX: 50,
        marginY: 50
    };

    const [scX, scY] = createAxis(svg, arrGraph, attr_area, settings.keyX, settings.showValues);

    const config = {
        "max": {index: 1, color: "red", label: "макс"},
        "min": {index: 0, color: "blue", label: "мин"}
    };

    if (settings.chartType === "dot") {
        settings.showValues.forEach(val => {
            const cfg = config[val];
            // БЕЗ СДВИГА — offset = 0
            createChart(svg, arrGraph, scX, scY, attr_area, cfg.color, cfg.index, 0);
        });
    } else {
        settings.showValues.forEach(val => {
            const cfg = config[val];
            createHistogram(svg, arrGraph, scX, scY, attr_area, cfg.color, cfg.index);
        });
    }
}

function createAxis(svg, data, attr_area, keyX, showValues) {
    let allValues = [];
    showValues.forEach(val => {
        const idx = val === "max" ? 1 : 0;
        allValues = allValues.concat(data.map(d => d.values[idx]));
    });
    
    const [min, max] = d3.extent(allValues);

    const scaleX = d3.scaleBand()
        .domain(data.map(d => d.labelX))
        .range([0, attr_area.width - 2 * attr_area.marginX])
        .padding(0.2);

    const scaleY = d3.scaleLinear()
        .domain([min * 0.85, max * 1.1])
        .range([attr_area.height - 2 * attr_area.marginY, 0]);

    const axisX = d3.axisBottom(scaleX);
    const axisY = d3.axisLeft(scaleY);

    let axisXGroup = svg.append("g")
        .attr("transform", `translate(${attr_area.marginX}, ${attr_area.height - attr_area.marginY})`)
        .call(axisX);

    if (data.length > 15) {
        axisXGroup.selectAll("text")
            .style("text-anchor", "end")
            .attr("dx", "-.8em")
            .attr("dy", ".15em")
            .attr("transform", d => "rotate(-45)")
            .style("font-size", "6px");
    } else {
        axisXGroup.selectAll("text")
            .style("text-anchor", "end")
            .attr("dx", "-.8em")
            .attr("dy", ".15em")
            .attr("transform", d => "rotate(-45)");
    }

    svg.append("g")
        .attr("transform", `translate(${attr_area.marginX}, ${attr_area.marginY})`)
        .call(axisY);

    return [scaleX, scaleY];
}

function createChart(svg, data, scaleX, scaleY, attr_area, color, valueIndex, offset = 0) {
    const r = valueIndex === 0 ? 2 : 6;
    
    svg.selectAll(`.dot-${valueIndex}`)
        .data(data)
        .enter()
        .append("circle")
        .attr("class", `dot-${valueIndex}`)
        .attr("r", r)
        .attr("cx", d => scaleX(d.labelX) + scaleX.bandwidth() / 2)
        .attr("cy", d => scaleY(d.values[valueIndex]))
        .attr("transform", `translate(${attr_area.marginX}, ${attr_area.marginY})`)
        .style("fill", color)
        .style("stroke", "black")
        .style("stroke-width", "0.5px");
}

function createHistogram(svg, data, scaleX, scaleY, attr_area, color, valueIndex) {
    const barWidth = scaleX.bandwidth() / 2;
    
    const offset = valueIndex === 0 ? 0 : barWidth;
    
    svg.selectAll(`.bar-${valueIndex}`)
        .data(data)
        .enter()
        .append("rect")
        .attr("class", `bar-${valueIndex}`)
        .attr("x", d => scaleX(d.labelX) + offset)
        .attr("y", d => scaleY(d.values[valueIndex]))
        .attr("width", barWidth)
        .attr("height", d => {
            const zeroY = scaleY.range()[0]; 
            return zeroY - scaleY(d.values[valueIndex]);
        })
        .attr("transform", `translate(${attr_area.marginX}, ${attr_area.marginY})`)
        .style("fill", color)
        .style("stroke", "black")
        .style("stroke-width", "0.5px");
}