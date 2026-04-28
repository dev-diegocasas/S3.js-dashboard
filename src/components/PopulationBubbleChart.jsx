import { useEffect, useRef } from "react";
import * as d3 from "d3";

export default function PopulationBubbleChart({ data }) {
  const svgRef = useRef();

  useEffect(() => {
    if (!data || !Array.isArray(data) || data.length === 0) {
      return;
    }

    d3.select("body .tooltip").remove();

    const tooltip = d3.select("body").append("div").attr("class", "tooltip");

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
      .style("cursor", "pointer")
      .on("mouseover", function(event, d) {
        d3.select(this).transition().duration(200).attr("fill-opacity", 1);
        tooltip.style("visibility", "visible")
          .html(`<strong>${d.data.name}</strong><br>GDP: $${d.data.gdp.toLocaleString()}B<br>Population: ${d.data.population.toLocaleString()}<br>Region: ${d.data.region}`);
      })
      .on("mousemove", function(event) {
        tooltip.style("top", (event.pageY - 10) + "px")
          .style("left", (event.pageX + 10) + "px");
      })
      .on("mouseout", function() {
        d3.select(this).transition().duration(200).attr("fill-opacity", 0.75);
        tooltip.style("visibility", "hidden");
      });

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
