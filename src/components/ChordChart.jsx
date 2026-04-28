import { useEffect, useRef } from "react";
import * as d3 from "d3";

export default function ChordChart({ data }) {
  const svgRef = useRef();

  useEffect(() => {
    if (!data || !Array.isArray(data) || data.length === 0) {
      return;
    }

    d3.select("body .tooltip").remove();

    const tooltip = d3.select("body").append("div").attr("class", "tooltip");

    const width = 600;
    const height = 600;
    const innerRadius = Math.min(width, height) * 0.3;
    const outerRadius = innerRadius + 30;

    const uniqueNodes = Array.from(
      new Set([...data.map((d) => d.source), ...data.map((d) => d.target)])
    );
    const nodeIndex = new Map(uniqueNodes.map((name, i) => [name, i]));
    const matrix = Array.from({ length: uniqueNodes.length }, () =>
      Array(uniqueNodes.length).fill(0)
    );

    data.forEach((d) => {
      const i = nodeIndex.get(d.source);
      const j = nodeIndex.get(d.target);
      matrix[i][j] += d.value;
    });

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();
    svg.attr("viewBox", `0 0 ${width} ${height}`).attr("preserveAspectRatio", "xMidYMid meet");

    const g = svg
      .append("g")
      .attr("transform", `translate(${width / 2},${height / 2})`);

    const chordGenerator = d3.chordDirected().padAngle(0.05).sortSubgroups(d3.descending);
    const arc = d3.arc().innerRadius(innerRadius).outerRadius(outerRadius);
    const ribbon = d3.ribbon().radius(innerRadius).source((d) => d.source).target((d) => d.target);

    const chordData = chordGenerator(matrix);
    const chords = chordData.filter((d) => d.source.value > 0 && d.target.value > 0);
    const chordGroups = chordData.groups;
    const color = d3.scaleOrdinal(d3.schemeCategory10);

    g.append("g")
      .selectAll("g")
      .data(chordGroups)
      .join("g")
      .append("path")
      .attr("fill", (d) => color(d.index))
      .attr("stroke", (d) => d3.rgb(color(d.index)).darker())
      .attr("d", arc);

    g.append("g")
      .attr("fill-opacity", 0.67)
      .selectAll("path")
      .data(chords)
      .join(
        enter => enter.append("path")
          .attr("d", ribbon)
          .attr("fill", (d) => color(d.source.index))
          .attr("stroke", (d) => d3.rgb(color(d.source.index)).darker())
          .attr("fill-opacity", 0)
          .style("cursor", "pointer")
          .call(enter => enter.transition().duration(500).attr("fill-opacity", 0.67)),
        update => update
          .call(update => update.transition().duration(500)
            .attr("d", ribbon)
          ),
        exit => exit.call(exit => exit.transition().duration(500).attr("fill-opacity", 0).remove())
      )
      .on("mouseover", function(event, d) {
        d3.select(this).transition().duration(200).attr("fill-opacity", 1);
        tooltip.style("visibility", "visible")
          .html(`<strong>${uniqueNodes[d.source.index]} → ${uniqueNodes[d.target.index]}</strong><br>Value: ${d.source.value}`);
      })
      .on("mousemove", function(event) {
        tooltip.style("top", (event.pageY - 10) + "px")
          .style("left", (event.pageX + 10) + "px");
      })
      .on("mouseout", function() {
        d3.select(this).transition().duration(200).attr("fill-opacity", 0.67);
        tooltip.style("visibility", "hidden");
      });

    g.append("g")
      .attr("font-size", 10)
      .attr("font-family", "sans-serif")
      .selectAll("g")
      .data(chordGroups)
      .join("g")
      .attr("transform", (d) => `rotate(${((d.startAngle + d.endAngle) / 2) * (180 / Math.PI) - 90})`)
      .append("text")
      .attr("x", outerRadius + 30)
      .attr("dy", "0.35em")
      .attr("text-anchor", (d) => ((d.startAngle + d.endAngle) / 2 > Math.PI ? "end" : null))
      .attr("transform", (d) => {
        const angle = (d.startAngle + d.endAngle) / 2;
        return angle > Math.PI ? "rotate(180) translate(-2)" : "translate(2)";
      })
      .text((d) => uniqueNodes[d.index]);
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
