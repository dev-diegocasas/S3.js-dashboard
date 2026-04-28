import { useEffect, useRef } from "react";
import * as d3 from "d3";

export default function BeeswarmChart({ data }) {
  const svgRef = useRef();

  useEffect(() => {
    if (!data || !Array.isArray(data) || data.length === 0) {
      return;
    }

    d3.select("body .tooltip").remove();

    const tooltip = d3.select("body").append("div").attr("class", "tooltip");

    const width = 900;
    const height = 400;
    const margin = { top: 20, right: 20, bottom: 60, left: 60 };

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();
    svg.attr("viewBox", `0 0 ${width} ${height}`).attr("preserveAspectRatio", "xMidYMid meet");

    const g = svg
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const xScale = d3
      .scaleBand()
      .domain(Array.from(new Set(data.map((d) => d.region))))
      .range([0, innerWidth])
      .padding(0.5);

    const yScale = d3
      .scaleLinear()
      .domain([0, d3.max(data, (d) => d.gdp)])
      .range([innerHeight, 0]);

    const color = d3.scaleOrdinal(d3.schemeCategory10);

    g.append("g")
      .attr("transform", `translate(0,${innerHeight})`)
      .call(d3.axisBottom(xScale))
      .append("text")
      .attr("x", innerWidth / 2)
      .attr("y", 40)
      .attr("fill", "#333")
      .attr("text-anchor", "middle")
      .attr("font-size", "12px")
      .text("Region");

    g.append("g")
      .call(d3.axisLeft(yScale))
      .append("text")
      .attr("transform", "rotate(-90)")
      .attr("x", -innerHeight / 2)
      .attr("y", -40)
      .attr("fill", "#333")
      .attr("text-anchor", "middle")
      .attr("font-size", "12px")
      .text("GDP (Billions USD)");

    const nodes = data.map((d) => ({
      ...d,
      x: xScale(d.region) + xScale.bandwidth() / 2,
      y: yScale(d.gdp),
    }));

    const simulation = d3
      .forceSimulation(nodes)
      .force("x", d3.forceX((d) => xScale(d.region) + xScale.bandwidth() / 2).strength(0.5))
      .force("y", d3.forceY((d) => yScale(d.gdp)).strength(0.1))
      .force("collide", d3.forceCollide().radius(12))
      .stop();

    for (let i = 0; i < 100; i++) {
      simulation.tick();
    }

    g.selectAll("circle")
      .data(nodes)
      .join(
        enter => enter.append("circle")
          .attr("cx", (d) => Math.max(6, Math.min(innerWidth - 6, d.x)))
          .attr("cy", (d) => Math.max(6, Math.min(innerHeight - 6, d.y)))
          .attr("r", 0)
          .attr("fill", (d) => color(d.region))
          .attr("opacity", 0.7)
          .attr("stroke", "#fff")
          .attr("stroke-width", 1.5)
          .style("cursor", "pointer")
          .call(enter => enter.transition().duration(500).attr("r", 6)),
        update => update
          .call(update => update.transition().duration(500)
            .attr("cx", (d) => Math.max(6, Math.min(innerWidth - 6, d.x)))
            .attr("cy", (d) => Math.max(6, Math.min(innerHeight - 6, d.y)))
          ),
        exit => exit.call(exit => exit.transition().duration(500).attr("r", 0).remove())
      )
      .on("mouseover", function(event, d) {
        d3.select(this).transition().duration(200).attr("r", 10).attr("opacity", 1);
        tooltip.style("visibility", "visible")
          .html(`<strong>${d.name}</strong><br>Region: ${d.region}<br>GDP: $${d.gdp}B`);
      })
      .on("mousemove", function(event) {
        tooltip.style("top", (event.pageY - 10) + "px")
          .style("left", (event.pageX + 10) + "px");
      })
      .on("mouseout", function() {
        d3.select(this).transition().duration(200).attr("r", 6).attr("opacity", 0.7);
        tooltip.style("visibility", "hidden");
      });

    g.selectAll("text.label")
      .data(nodes)
      .join("text")
      .attr("class", "label")
      .attr("x", (d) => Math.max(6, Math.min(innerWidth - 6, d.x)))
      .attr("y", (d) => Math.max(6, Math.min(innerHeight - 6, d.y)) - 10)
      .attr("text-anchor", "middle")
      .attr("font-size", "9px")
      .attr("fill", "#333")
      .text((d) => d.name);
  }, [data]);

  return (
    <svg
      ref={svgRef}
      style={{
        width: "100%",
        height: "auto",
        minHeight: "400px",
      }}
    />
  );
}
