import { useEffect, useRef } from "react";
import * as d3 from "d3";

export default function TradeStackedAreaChart({ tradeMatrix, countries }) {
  const svgRef = useRef();

  useEffect(() => {
    if (!tradeMatrix || !Array.isArray(tradeMatrix) || !countries || !Array.isArray(countries)) {
      return;
    }

    d3.select("body .tooltip").remove();

    const tooltip = d3.select("body").append("div").attr("class", "tooltip");

    const width = 900;
    const height = 500;
    const margin = { top: 30, right: 20, bottom: 50, left: 70 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const regionMap = new Map(countries.map((country) => [country.name, country.region]));
    const sourceRegions = Array.from(new Set(tradeMatrix.map((item) => regionMap.get(item.source)).filter(Boolean)));
    const targetRegions = Array.from(new Set(tradeMatrix.map((item) => regionMap.get(item.target)).filter(Boolean)));

    const rowMap = new Map(
      targetRegions.map((targetRegion) => [
        targetRegion,
        sourceRegions.reduce((acc, sourceRegion) => {
          acc[sourceRegion] = 0;
          return acc;
        }, { target: targetRegion }),
      ])
    );

    tradeMatrix.forEach((item) => {
      const sourceRegion = regionMap.get(item.source);
      const targetRegion = regionMap.get(item.target);
      if (!sourceRegion || !targetRegion) {
        return;
      }
      rowMap.get(targetRegion)[sourceRegion] += item.value;
    });

    const stackedData = Array.from(rowMap.values());
    const stack = d3.stack().keys(sourceRegions).order(d3.stackOrderNone).offset(d3.stackOffsetWiggle);
    const series = stack(stackedData);

    const xScale = d3.scalePoint().domain(targetRegions).range([0, innerWidth]).padding(0.5);
    const yScale = d3
      .scaleLinear()
      .domain([d3.min(series, (s) => d3.min(s, (d) => d[0])), d3.max(series, (s) => d3.max(s, (d) => d[1]))])
      .range([innerHeight, 0])
      .nice();

    const color = d3.scaleOrdinal(d3.schemeSet2).domain(sourceRegions);
    const area = d3
      .area()
      .x((d) => xScale(d.data.target))
      .y0((d) => yScale(d[0]))
      .y1((d) => yScale(d[1]))
      .curve(d3.curveCatmullRom);

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();
    svg.attr("viewBox", `0 0 ${width} ${height}`).attr("preserveAspectRatio", "xMidYMid meet");

    const g = svg
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    g.selectAll("path")
      .data(series)
      .join("path")
      .attr("d", area)
      .attr("fill", (d) => color(d.key))
      .attr("stroke", "#fff")
      .attr("stroke-width", 1)
      .attr("fill-opacity", 0.85)
      .style("cursor", "pointer")
      .on("mouseover", function(event, d) {
        d3.select(this).transition().duration(200).attr("fill-opacity", 1);
        tooltip.style("visibility", "visible")
          .html(`<strong>${d.key} → ${d[0].data.target}</strong><br>Value: ${d3.sum(d, layer => layer[1] - layer[0]).toLocaleString()}`);
      })
      .on("mousemove", function(event) {
        tooltip.style("top", (event.pageY - 10) + "px")
          .style("left", (event.pageX + 10) + "px");
      })
      .on("mouseout", function() {
        d3.select(this).transition().duration(200).attr("fill-opacity", 0.85);
        tooltip.style("visibility", "hidden");
      });

    const xAxis = d3.axisBottom(xScale);
    const yAxis = d3.axisLeft(yScale).ticks(5);

    g.append("g").attr("transform", `translate(0,${innerHeight})`).call(xAxis);
    g.append("g").call(yAxis);

    g.append("text")
      .attr("x", innerWidth / 2)
      .attr("y", innerHeight + margin.bottom - 5)
      .attr("text-anchor", "middle")
      .attr("fill", "#333")
      .attr("font-size", "12px")
      .text("Destinos de comercio por región");

    const legend = svg
      .append("g")
      .attr("transform", `translate(${margin.left + 10},${margin.top})`);

    legend
      .selectAll("g")
      .data(sourceRegions)
      .join("g")
      .attr("transform", (d, i) => `translate(0,${i * 22})`)
      .call((g) => {
        g.append("rect")
          .attr("x", 0)
          .attr("width", 14)
          .attr("height", 14)
          .attr("fill", (d) => color(d));
        g.append("text")
          .attr("x", 20)
          .attr("y", 11)
          .attr("fill", "#333")
          .attr("font-size", "12px")
          .text((d) => d);
      });
  }, [tradeMatrix, countries]);

  return (
    <svg
      ref={svgRef}
      style={{
        width: "100%",
        height: "auto",
        minHeight: "420px",
      }}
    />
  );
}
