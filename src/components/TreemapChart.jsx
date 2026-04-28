import { useEffect, useRef } from "react";
import * as d3 from "d3";

export default function TreemapChart({ data }) {
  const svgRef = useRef();

  useEffect(() => {
    if (!data || !data.name) {
      return;
    }

    d3.select("body .tooltip").remove();

    const tooltip = d3.select("body").append("div").attr("class", "tooltip");

    const width = 700;
    const height = 500;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();
    svg.attr("viewBox", `0 0 ${width} ${height}`).attr("preserveAspectRatio", "xMidYMid meet");

    const root = d3.hierarchy(data).sum((d) => d.value);

    const treemap = d3.treemap().size([width, height]).paddingTop(28).paddingRight(8).paddingBottom(8).paddingLeft(8);

    treemap(root);

    const color = d3.scaleOrdinal(d3.schemeSet3);

    const g = svg.append("g");

    const leaves = g
      .selectAll("g")
      .data(root.leaves())
      .join("g")
      .attr("transform", (d) => `translate(${d.x0},${d.y0})`);

    leaves
      .append("rect")
      .attr("width", (d) => d.x1 - d.x0)
      .attr("height", (d) => d.y1 - d.y0)
      .attr("fill", (d) => color(d.parent.data.name))
      .attr("stroke", "#fff")
      .attr("stroke-width", 2)
      .attr("opacity", 0)
      .style("cursor", "pointer")
      .on("mouseover", function(event, d) {
        d3.select(this).transition().duration(200).attr("opacity", 0.8);
        tooltip.style("visibility", "visible")
          .html(`<strong>${d.data.name}</strong><br>Value: $${(d.data.value / 1000).toFixed(0)}B<br>Parent: ${d.parent.data.name}`);
      })
      .on("mousemove", function(event) {
        tooltip.style("top", (event.pageY - 10) + "px")
          .style("left", (event.pageX + 10) + "px");
      })
      .on("mouseout", function() {
        d3.select(this).transition().duration(200).attr("opacity", 1);
        tooltip.style("visibility", "hidden");
      })
      .transition()
      .duration(500)
      .attr("opacity", 1);

    leaves
      .append("text")
      .attr("x", 4)
      .attr("y", 20)
      .attr("font-size", "12px")
      .attr("font-weight", "bold")
      .attr("fill", "#333")
      .text((d) => d.data.name);

    leaves
      .append("text")
      .attr("x", 4)
      .attr("y", 35)
      .attr("font-size", "11px")
      .attr("fill", "#666")
      .text((d) => `$${(d.data.value / 1000).toFixed(0)}B`);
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
