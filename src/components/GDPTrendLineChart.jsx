import { useEffect, useRef } from "react";
import * as d3 from "d3";

export default function GDPTrendLineChart({ data }) {
  const svgRef = useRef();

  useEffect(() => {
    if (!data || !Array.isArray(data) || data.length === 0) {
      return;
    }

    d3.select("body .tooltip").remove();

    const tooltip = d3.select("body").append("div").attr("class", "tooltip");

    const width = 900;
    const height = 520;
    const margin = { top: 40, right: 140, bottom: 50, left: 60 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const regions = Object.keys(data[0]).filter((key) => key !== "year");
    const color = d3.scaleOrdinal(d3.schemeCategory10).domain(regions);

    const xScale = d3
      .scalePoint()
      .domain(data.map((d) => d.year))
      .range([0, innerWidth])
      .padding(0.5);

    const yScale = d3
      .scaleLinear()
      .domain([0, d3.max(data, (d) => d3.max(regions, (region) => d[region]))])
      .range([innerHeight, 0])
      .nice();

    const line = d3
      .line()
      .x((d) => xScale(d.year))
      .y((d) => yScale(d.value))
      .curve(d3.curveMonotoneX);

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();
    svg.attr("viewBox", `0 0 ${width} ${height}`).attr("preserveAspectRatio", "xMidYMid meet");

    const g = svg
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    g.append("g")
      .attr("transform", `translate(0,${innerHeight})`)
      .call(d3.axisBottom(xScale).tickFormat(d3.format("d")));

    g.append("g").call(d3.axisLeft(yScale).ticks(5));

    const series = regions.map((region) => ({
      region,
      values: data.map((d) => ({ year: d.year, value: d[region] })),
    }));

    g.selectAll("path")
      .data(series)
      .join("path")
      .attr("fill", "none")
      .attr("stroke", (d) => color(d.region))
      .attr("stroke-width", 3)
      .attr("d", (d) => line(d.values));

    g.selectAll("circle")
      .data(series.flatMap((serie) => serie.values.map((value) => ({ ...value, region: serie.region }))))
      .join("circle")
      .attr("cx", (d) => xScale(d.year))
      .attr("cy", (d) => yScale(d.value))
      .attr("r", 4)
      .attr("fill", (d) => color(d.region))
      .style("cursor", "pointer")
      .on("mouseover", function(event, d) {
        d3.select(this).transition().duration(200).attr("r", 6);
        tooltip.style("visibility", "visible")
          .html(`<strong>${d.region} (${d.year})</strong><br>GDP: $${d.value.toLocaleString()}B`);
      })
      .on("mousemove", function(event) {
        tooltip.style("top", (event.pageY - 10) + "px")
          .style("left", (event.pageX + 10) + "px");
      })
      .on("mouseout", function() {
        d3.select(this).transition().duration(200).attr("r", 4);
        tooltip.style("visibility", "hidden");
      });

    const legend = svg.append("g").attr("transform", `translate(${margin.left + innerWidth + 20},${margin.top})`);
    legend
      .selectAll("g")
      .data(regions)
      .join("g")
      .attr("transform", (d, i) => `translate(0,${i * 26})`)
      .call((g) => {
        g.append("rect")
          .attr("width", 14)
          .attr("height", 14)
          .attr("fill", (d) => color(d));
        g.append("text")
          .attr("x", 20)
          .attr("y", 12)
          .attr("fill", "#333")
          .attr("font-size", "13px")
          .text((d) => d);
      });

    g.append("text")
      .attr("x", innerWidth / 2)
      .attr("y", -12)
      .attr("text-anchor", "middle")
      .attr("fill", "#222")
      .attr("font-size", "16px")
      .attr("font-weight", "700")
      .text("Evolución del PIB por región");
  }, [data]);

  return (
    <svg
      ref={svgRef}
      style={{
        width: "100%",
        height: "auto",
        minHeight: "480px",
      }}
    />
  );
}
