import { useEffect, useRef } from "react";
import * as d3 from "d3";

export default function EnergySunburstChart({ data }) {
  const svgRef = useRef();

  useEffect(() => {
    if (!data || !data.nodes || !Array.isArray(data.nodes) || !data.links || !Array.isArray(data.links)) {
      return;
    }

    d3.select("body .tooltip").remove();

    const tooltip = d3.select("body").append("div").attr("class", "tooltip");

    const width = 700;
    const height = 500;
    const radius = Math.min(width, height) / 2;

    const nodesById = new Map(data.nodes.map((node, idx) => [idx, node.id]));
    const sourceMap = new Map();

    data.links.forEach((link) => {
      const sourceId = nodesById.get(link.source);
      const targetId = nodesById.get(link.target);
      if (!sourceId || !targetId) {
        return;
      }
      const group = sourceMap.get(sourceId) || { name: sourceId, children: [] };
      group.children.push({ name: targetId, value: link.value });
      sourceMap.set(sourceId, group);
    });

    const rootData = { name: "Energía", children: Array.from(sourceMap.values()) };

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();
    svg.attr("viewBox", `0 0 ${width} ${height}`).attr("preserveAspectRatio", "xMidYMid meet");

    const root = d3
      .hierarchy(rootData)
      .sum((d) => d.value)
      .sort((a, b) => b.value - a.value);

    d3.partition().size([2 * Math.PI, radius])(root);

    const color = d3.scaleOrdinal(d3.schemeCategory10);
    const arc = d3
      .arc()
      .startAngle((d) => d.x0)
      .endAngle((d) => d.x1)
      .innerRadius((d) => d.y0)
      .outerRadius((d) => d.y1)
      .padAngle(0.005)
      .padRadius(radius / 2);

    const g = svg.append("g").attr("transform", `translate(${width / 2},${height / 2})`);

    const slices = g
      .selectAll("path")
      .data(root.descendants().filter((d) => d.depth > 0))
      .join("path")
      .attr("d", arc)
      .attr("fill", (d) => color(d.ancestors().find((node) => node.depth === 1)?.data.name))
      .attr("stroke", "#fff")
      .attr("stroke-width", 1)
      .style("cursor", "pointer")
      .on("mouseover", function(event, d) {
        d3.select(this).transition().duration(200).attr("stroke-width", 3);
        tooltip.style("visibility", "visible")
          .html(`<strong>${d.data.name}</strong><br>Value: ${d.value.toLocaleString()} TWh`);
      })
      .on("mousemove", function(event) {
        tooltip.style("top", (event.pageY - 10) + "px")
          .style("left", (event.pageX + 10) + "px");
      })
      .on("mouseout", function() {
        d3.select(this).transition().duration(200).attr("stroke-width", 1);
        tooltip.style("visibility", "hidden");
      });

    g.append("text")
      .attr("text-anchor", "middle")
      .attr("dy", "-1.1em")
      .attr("font-size", "16px")
      .attr("font-weight", "700")
      .text("Rutas de energía");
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
