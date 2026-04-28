import { useEffect, useRef } from "react";
import * as d3 from "d3";

export default function PopulationBubbleChart({ data }) {
  const svgRef = useRef();

  useEffect(() => {
    if (!data || !Array.isArray(data) || data.length === 0) {
      return;
    }

    const width = 900;
    const height = 520;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();
    svg.attr("viewBox", `0 0 ${width} ${height}`).attr("preserveAspectRatio", "xMidYMid meet");

    const root = d3
      .hierarchy({ children: data })
      .sum((d) => d.population)
      .sort((a, b) => b.value - a.value);

    d3.pack().size([width, height]).padding(6)(root);

    const color = d3.scaleOrdinal(d3.schemeSet3).domain(Array.from(new Set(data.map((d) => d.region))));

    const group = svg.append("g");

    const nodes = group
      .selectAll("g")
      .data(root.leaves())
      .join("g")
      .attr("transform", (d) => `translate(${d.x},${d.y})`);

    nodes
      .append("circle")
      .attr("r", (d) => d.r)
      .attr("fill", (d) => color(d.data.region))
      .attr("fill-opacity", 0.75)
      .attr("stroke", "#fff")
      .attr("stroke-width", 2)
      .append("title")
      .text((d) => `${d.data.name}\nGDP: ${d.data.gdp.toLocaleString()} B\nPoblación: ${d.data.population.toLocaleString()}\nRegión: ${d.data.region}`);

    nodes
      .append("text")
      .attr("text-anchor", "middle")
      .attr("dy", "0.35em")
      .attr("font-size", "10px")
      .attr("fill", "#222")
      .text((d) => d.data.name);
  }, [data]);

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
